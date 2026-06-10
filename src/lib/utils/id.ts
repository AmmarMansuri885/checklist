import { v4 as uuidv4 } from 'uuid';

export function generateId(): string {
  return uuidv4();
}

const DEVICE_ID_KEY = 'pulse_device_id';

export function getDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = uuidv4();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}
