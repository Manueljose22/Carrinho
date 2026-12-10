import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(value));
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return response({ error: "Método não permitido." }, 405);
  }

  const authorization = request.headers.get("Authorization");
  const token = authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return response({ error: "Sessão não autenticada." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error("Configuração Supabase incompleta na função de notificações.");
    return response({ error: "Serviço de notificações não configurado." }, 500);
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) {
    return response({ error: "Sessão inválida ou expirada." }, 401);
  }

  let body: { shiftId?: string };
  try {
    body = await request.json();
  } catch {
    return response({ error: "Pedido inválido." }, 400);
  }

  const shiftId = body.shiftId?.trim();
  if (!shiftId) return response({ error: "Identificador do turno em falta." }, 400);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: coordinator, error: coordinatorError } = await admin
    .from("profiles")
    .select("id, congregation_id, role, is_active")
    .eq("id", authData.user.id)
    .single();

  if (coordinatorError || !coordinator || coordinator.role !== "coordinator" || !coordinator.is_active) {
    return response({ error: "Apenas coordenadores activos podem enviar esta notificação." }, 403);
  }

  const { data: shift, error: shiftError } = await admin
    .from("shifts")
    .select("id, congregation_id, service_point_id, starts_at, ends_at, status")
    .eq("id", shiftId)
    .single();

  if (shiftError || !shift || shift.congregation_id !== coordinator.congregation_id) {
    return response({ error: "Turno não encontrado nesta congregação." }, 404);
  }

  if (shift.status !== "cancelled") {
    return response({ error: "O turno ainda não está cancelado." }, 409);
  }

  const [{ data: signups, error: signupsError }, { data: point, error: pointError }] = await Promise.all([
    admin
      .from("shift_signups")
      .select("profile_id")
      .eq("shift_id", shiftId)
      .eq("status", "active"),
    admin
      .from("service_points")
      .select("name")
      .eq("id", shift.service_point_id)
      .single(),
  ]);

  if (signupsError) {
    console.error("Falha ao consultar inscrições do turno:", signupsError.message);
    return response({ error: "Não foi possível consultar os inscritos." }, 500);
  }

  const profileIds = [...new Set((signups ?? []).map((signup) => signup.profile_id))];
  if (profileIds.length === 0) {
    return response({ sent: 0, recipients: 0, message: "O turno não tinha inscrições activas." });
  }

  const { data: profiles, error: profilesError } = await admin
    .from("profiles")
    .select("id")
    .in("id", profileIds)
    .eq("congregation_id", shift.congregation_id)
    .eq("is_active", true);

  if (profilesError) {
    console.error("Falha ao validar publicadores inscritos:", profilesError.message);
    return response({ error: "Não foi possível validar os inscritos." }, 500);
  }

  const activeProfileIds = (profiles ?? []).map((profile) => profile.id);
  if (activeProfileIds.length === 0) {
    return response({ sent: 0, recipients: 0, message: "Não existem inscritos activos para notificar." });
  }

  const { data: devices, error: devicesError } = await admin
    .from("push_devices")
    .select("id, profile_id, expo_push_token")
    .in("profile_id", activeProfileIds)
    .eq("is_active", true);

  if (devicesError) {
    console.error("Falha ao consultar dispositivos:", devicesError.message);
    return response({ error: "Não foi possível consultar os dispositivos registados." }, 500);
  }

  const uniqueDevices = [...new Map((devices ?? []).map((device) => [device.expo_push_token, device])).values()];
  if (uniqueDevices.length === 0) {
    return response({
      sent: 0,
      recipients: activeProfileIds.length,
      message: "Os inscritos ainda não têm dispositivos autorizados para notificações push.",
    });
  }

  const pointName = pointError ? "ponto de serviço" : point?.name ?? "ponto de serviço";
  const date = formatDate(shift.starts_at);
  const start = formatTime(shift.starts_at);
  const end = formatTime(shift.ends_at);
  const messages = uniqueDevices.map((device) => ({
    to: device.expo_push_token,
    sound: "default",
    priority: "high",
    channelId: "carrinho-general",
    title: "Turno cancelado",
    body: `O turno do dia ${date}, das ${start} às ${end}, no ponto ${pointName}, no qual estavas inscrito, foi cancelado pelo coordenador.`,
    data: { type: "shift_cancelled", shiftId },
  }));

  let sent = 0;
  let failed = 0;
  const invalidTokens: string[] = [];

  for (let index = 0; index < messages.length; index += 100) {
    const batch = messages.slice(index, index + 100);
    try {
      const pushResponse = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-Encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(batch),
      });

      if (!pushResponse.ok) {
        failed += batch.length;
        console.error("Expo Push API respondeu com erro:", pushResponse.status);
        continue;
      }

      const result = await pushResponse.json();
      const tickets = Array.isArray(result.data) ? result.data : [];
      batch.forEach((message, batchIndex) => {
        const ticket = tickets[batchIndex];
        if (ticket?.status === "ok") {
          sent += 1;
        } else {
          failed += 1;
          if (ticket?.details?.error === "DeviceNotRegistered") {
            invalidTokens.push(message.to);
          }
        }
      });
    } catch (error) {
      failed += batch.length;
      console.error("Falha ao contactar Expo Push API:", error);
    }
  }

  if (invalidTokens.length > 0) {
    await admin
      .from("push_devices")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .in("expo_push_token", invalidTokens);
  }

  return response({
    sent,
    failed,
    recipients: activeProfileIds.length,
    devices: uniqueDevices.length,
  });
});
