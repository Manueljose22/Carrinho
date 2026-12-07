export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.trim() ?? '';

export const IS_API_CONFIGURED = API_BASE_URL.length > 0;
