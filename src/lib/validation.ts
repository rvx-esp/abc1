export const BD_PHONE = /^(\+?88)?01[3-9]\d{8}$/;
export const TRX_ID = /^[A-Z0-9]{8,12}$/;

export const normalizePhone = (value: string) => value.replace(/[\s()-]/g, "");
export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
