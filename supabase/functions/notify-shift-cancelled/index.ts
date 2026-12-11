import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type NotificationStatus = "completed" | "failed_before_send" | "uncertain";

type NotificationCounts = {
  recipients: number;
  devices: number;
  sent: number;
  failed: number;
  uncertain: number;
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

async function finishNotification(
  admin: ReturnType<typeof createClient>,
  shiftId: string,
  cancellationId: string,
  status: NotificationStatus,
  counts: NotificationCounts,
  lastError: string | null = null,
) {
  const { data, error } = await admin.rpc("finish_shift_cancellation_notification", {
    p_shift_id: shiftId,
    p_cancellation_id: cancellationId,
    p_status: status,
    p_recipients: counts.recipients,
    p_devices: counts.devices,
    p_sent: counts.sent,
    p_failed: counts.failed,
    p_uncertain: counts.uncertain,
    p_last_error: lastError,
  });

  if (error) throw error;
  if (data !== true) {
    throw new Error("O registo da tentativa de notificação já não está em processamento.");
  }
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
    .select("id, cancellation_id, congregation_id, service_point_id, starts_at, ends_at, status")
    .eq("id", shiftId)
    .single();

  if (shiftError || !shift || shift.congregation_id !== coordinator.congregation_id) {
    return response({ error: "Turno não encontrado nesta congregação." }, 404);
  }

  if (shift.status !== "cancelled") {
    return response({ error: "O turno ainda não está cancelado." }, 409);
  }

  const { data: claimRows, error: claimError } = await admin.rpc(
    "claim_shift_cancellation_notification",
    {
      p_shift_id: shiftId,
      p_cancellation_id: shift.cancellation_id,
      p_congregation_id: shift.congregation_id,
    },
  );

  if (claimError) {
    console.error("Não foi possível adquirir o processamento da notificação:", claimError.message);
    return response({ error: "Não foi possível iniciar o envio da notificação." }, 500);
  }

  const claim = Array.isArray(claimRows) ? claimRows[0] : null;
  if (!claim) {
    return response({ error: "O servidor não devolveu o estado do processamento." }, 500);
  }

  if (!claim.claimed) {
    return response({
      sent: 0,
      failed: 0,
      uncertain: 0,
      recipients: 0,
      devices: 0,
      alreadyProcessed: true,
      status: claim.notification_status,
      attempts: claim.attempts,
      message: "A notificação deste turno já foi processada ou está em processamento. Não foi feito novo envio.",
    });
  }

  const emptyCounts: NotificationCounts = {
    recipients: 0,
    devices: 0,
    sent: 0,
    failed: 0,
    uncertain: 0,
  };

  const failBeforeSend = async (message: string) => {
    try {
      await finishNotification(admin, shiftId, shift.cancellation_id, "failed_before_send", emptyCounts, message);
    } catch (finishError) {
      console.error("Não foi possível registar a falha anterior ao envio:", finishError);
    }
    return response({ error: message, retryable: true }, 500);
  };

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
    return await failBeforeSend("Não foi possível consultar os inscritos.");
  }

  const profileIds = [...new Set((signups ?? []).map((signup) => signup.profile_id))];
  if (profileIds.length === 0) {
    try {
      await finishNotification(admin, shiftId, shift.cancellation_id, "completed", emptyCounts);
    } catch (error) {
      console.error("Não foi possível concluir o registo da notificação:", error);
      return response({ error: "Não foi possível registar o resultado da notificação." }, 500);
    }
    return response({ ...emptyCounts, message: "O turno não tinha inscrições activas." });
  }

  const { data: profiles, error: profilesError } = await admin
    .from("profiles")
    .select("id")
    .in("id", profileIds)
    .eq("congregation_id", shift.congregation_id)
    .eq("is_active", true);

  if (profilesError) {
    console.error("Falha ao validar publicadores inscritos:", profilesError.message);
    return await failBeforeSend("Não foi possível validar os inscritos.");
  }

  const activeProfileIds = (profiles ?? []).map((profile) => profile.id);
  if (activeProfileIds.length === 0) {
    try {
      await finishNotification(admin, shiftId, shift.cancellation_id, "completed", emptyCounts);
    } catch (error) {
      console.error("Não foi possível concluir o registo da notificação:", error);
      return response({ error: "Não foi possível registar o resultado da notificação." }, 500);
    }
    return response({ ...emptyCounts, message: "Não existem inscritos activos para notificar." });
  }

  const { data: devices, error: devicesError } = await admin
    .from("push_devices")
    .select("id, profile_id, expo_push_token")
    .in("profile_id", activeProfileIds)
    .eq("is_active", true);

  if (devicesError) {
    console.error("Falha ao consultar dispositivos:", devicesError.message);
    return await failBeforeSend("Não foi possível consultar os dispositivos registados.");
  }

  const uniqueDevices = [
    ...new Map((devices ?? []).map((device) => [device.expo_push_token, device])).values(),
  ];

  const counts: NotificationCounts = {
    recipients: activeProfileIds.length,
    devices: uniqueDevices.length,
    sent: 0,
    failed: 0,
    uncertain: 0,
  };

  if (uniqueDevices.length === 0) {
    try {
      await finishNotification(admin, shiftId, shift.cancellation_id, "completed", counts);
    } catch (error) {
      console.error("Não foi possível concluir o registo da notificação:", error);
      return response({ error: "Não foi possível registar o resultado da notificação." }, 500);
    }
    return response({
      ...counts,
      message: "Os inscritos ainda não têm dispositivos autorizados para notificações push.",
    });
  }

  if (pointError) {
    console.warn("Não foi possível obter o nome do ponto de serviço:", pointError.message);
  }

  const pointName = point?.name ?? "ponto de serviço";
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

  const invalidTokens: string[] = [];
  const processingErrors: string[] = [];
  let responseAnomaly = false;

  for (let index = 0; index < messages.length; index += 100) {
    const batch = messages.slice(index, index + 100);

    let pushResponse: Response;
    try {
      pushResponse = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-Encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(batch),
      });
    } catch (error) {
      counts.uncertain += batch.length;
      processingErrors.push("Falha de rede ao contactar o Expo Push API.");
      console.error("Falha ao contactar Expo Push API:", error);
      continue;
    }

    if (!pushResponse.ok) {
      counts.uncertain += batch.length;
      processingErrors.push(`Expo Push API respondeu com HTTP ${pushResponse.status}.`);
      console.error("Expo Push API respondeu com erro:", pushResponse.status);
      continue;
    }

    let result: { data?: unknown };
    try {
      result = await pushResponse.json();
    } catch (error) {
      counts.uncertain += batch.length;
      processingErrors.push("Resposta JSON inválida do Expo Push API.");
      console.error("Não foi possível interpretar a resposta do Expo Push API:", error);
      continue;
    }

    if (!Array.isArray(result.data)) {
      counts.uncertain += batch.length;
      processingErrors.push("Resposta do Expo Push API sem a lista de tickets.");
      continue;
    }

    const tickets = result.data as Array<{
      status?: string;
      details?: { error?: string };
      message?: string;
    }>;

    if (tickets.length !== batch.length) {
      responseAnomaly = true;
      processingErrors.push("O número de tickets devolvido pelo Expo não corresponde ao lote enviado.");
    }

    for (let batchIndex = 0; batchIndex < batch.length; batchIndex += 1) {
      const ticket = tickets[batchIndex];

      if (ticket?.status === "ok") {
        counts.sent += 1;
      } else if (ticket?.status === "error") {
        counts.failed += 1;
        if (ticket.details?.error === "DeviceNotRegistered") {
          invalidTokens.push(batch[batchIndex].to);
        }
      } else {
        counts.uncertain += 1;
      }

      if (ticket?.message) {
        processingErrors.push(ticket.message);
      }
    }
  }

  if (invalidTokens.length > 0) {
    const { error: deactivateError } = await admin
      .from("push_devices")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .in("expo_push_token", [...new Set(invalidTokens)]);

    if (deactivateError) {
      console.error("Não foi possível desactivar tokens inválidos:", deactivateError.message);
      processingErrors.push("Não foi possível desactivar todos os tokens inválidos.");
    }
  }

  const finalStatus: NotificationStatus =
    counts.uncertain > 0 || responseAnomaly ? "uncertain" : "completed";
  const lastError = processingErrors.length > 0
    ? [...new Set(processingErrors)].slice(0, 5).join(" ")
    : null;

  try {
    await finishNotification(admin, shiftId, shift.cancellation_id, finalStatus, counts, lastError);
  } catch (error) {
    // Keep the row in processing if finalization fails. A later invocation must
    // not resend messages whose acceptance may already have occurred.
    console.error("Não foi possível registar o resultado final das notificações:", error);
    return response({
      error: "As notificações foram processadas, mas não foi possível registar o resultado.",
      ...counts,
      status: "processing",
    }, 500);
  }

  return response({
    ...counts,
    status: finalStatus,
  });
});
