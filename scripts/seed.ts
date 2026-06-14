import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

/**
 * Script de seed: lee data/seed.json, maneja inconsistencias y puebla la DB.
 * Ejecutar con: npm run seed
 */

interface RawUser {
  id: string;
  name: string;
  email: string;
  plan?: string;
}

interface RawService {
  id: string;
  name: string;
  duration_minutes: number;
  price?: number;
  non_refundable?: boolean;
}

interface RawProfessional {
  id: string;
  name: string;
}

interface RawBooking {
  id: string;
  user_id: string;
  service_id: string;
  professional_id: string;
  starts_at: string;
  status: string;
  price_paid?: number;
  refund_amount?: number;
  cancelled_at?: string;
}

interface SeedData {
  users: RawUser[];
  services: RawService[];
  professionals: RawProfessional[];
  bookings: RawBooking[];
}

function normalizeDate(raw: string): string | null {
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) {
      return null;
    }
    return d.toISOString();
  } catch {
    return null;
  }
}

function main(): void {
  const dbPath = path.resolve(__dirname, '..', 'booking.db');
  const schemaPath = path.resolve(__dirname, '..', 'src', 'lib', 'schema.sql');
  const seedPath = path.resolve(__dirname, '..', 'data', 'seed.json');

  // Eliminar DB anterior si existe
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('[seed] DB anterior eliminada');
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Aplicar schema
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
  console.log('[seed] Schema aplicado');

  // Leer seed data
  const raw = fs.readFileSync(seedPath, 'utf-8');
  const data: SeedData = JSON.parse(raw);

  const seenIds = new Set<string>();

  // --- Users ---
  const insertUser = db.prepare(
    'INSERT OR IGNORE INTO users (id, name, email, plan) VALUES (?, ?, ?, ?)',
  );
  let usersInserted = 0;
  for (const u of data.users) {
    const plan = u.plan || 'standard'; // default standard si falta
    insertUser.run(u.id, u.name, u.email, plan);
    usersInserted++;
    if (!u.plan) {
      console.log(`[seed] Usuario ${u.id}: plan faltante, asignado 'standard'`);
    }
  }
  console.log(`[seed] ${usersInserted} usuarios insertados`);

  // --- Services ---
  const insertService = db.prepare(
    'INSERT OR IGNORE INTO services (id, name, duration_minutes, price, non_refundable) VALUES (?, ?, ?, ?, ?)',
  );
  let servicesInserted = 0;
  for (const s of data.services) {
    const price = s.price ?? 0; // default 0 si falta
    const nonRefundable = s.non_refundable ? 1 : 0; // default false si falta
    insertService.run(s.id, s.name, s.duration_minutes, price, nonRefundable);
    servicesInserted++;
    if (s.price === undefined) {
      console.log(`[seed] Servicio ${s.id}: price faltante, asignado 0`);
    }
    if (s.non_refundable === undefined) {
      console.log(`[seed] Servicio ${s.id}: non_refundable faltante, asignado false`);
    }
  }
  console.log(`[seed] ${servicesInserted} servicios insertados`);

  // --- Professionals ---
  const insertProfessional = db.prepare(
    'INSERT OR IGNORE INTO professionals (id, name) VALUES (?, ?)',
  );
  let profsInserted = 0;
  for (const p of data.professionals) {
    insertProfessional.run(p.id, p.name);
    profsInserted++;
  }
  console.log(`[seed] ${profsInserted} profesionales insertados`);

  // --- Bookings ---
  // Desactivar FK temporalmente para insertar bookings con posibles refs inválidas
  db.pragma('foreign_keys = OFF');

  const insertBooking = db.prepare(
    `INSERT OR IGNORE INTO bookings (id, user_id, service_id, professional_id, starts_at, ends_at, status, price_paid, refund_amount, cancelled_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  // Cargar duraciones de servicios para calcular ends_at
  const serviceDurations = new Map<string, number>();
  for (const s of data.services) {
    serviceDurations.set(s.id, s.duration_minutes);
  }

  let bookingsInserted = 0;
  let bookingsSkipped = 0;

  for (const b of data.bookings) {
    // Verificar ID duplicado
    if (seenIds.has(b.id)) {
      console.log(`[seed] Booking ${b.id}: ID duplicado, ignorado`);
      bookingsSkipped++;
      continue;
    }
    seenIds.add(b.id);

    // Normalizar fecha
    const startsAt = normalizeDate(b.starts_at);
    if (!startsAt) {
      console.log(`[seed] Booking ${b.id}: fecha inválida '${b.starts_at}', ignorado`);
      bookingsSkipped++;
      continue;
    }

    // Calcular ends_at
    const duration = serviceDurations.get(b.service_id) || 60; // default 60 min
    const startsDate = new Date(startsAt);
    const endsDate = new Date(startsDate.getTime() + duration * 60 * 1000);
    const endsAt = endsDate.toISOString();

    // price_paid default
    const pricePaid = b.price_paid ?? 0;
    if (b.price_paid === undefined) {
      console.log(`[seed] Booking ${b.id}: price_paid faltante, asignado 0`);
    }

    const refundAmount = b.refund_amount ?? null;
    const cancelledAt = b.cancelled_at ? normalizeDate(b.cancelled_at) : null;

    insertBooking.run(
      b.id,
      b.user_id,
      b.service_id,
      b.professional_id,
      startsAt,
      endsAt,
      b.status || 'active',
      pricePaid,
      refundAmount,
      cancelledAt,
    );
    bookingsInserted++;
  }

  db.pragma('foreign_keys = ON');
  console.log(`[seed] ${bookingsInserted} reservas insertadas, ${bookingsSkipped} ignoradas`);

  db.close();
  console.log('[seed] Seed completado exitosamente');
}

main();
