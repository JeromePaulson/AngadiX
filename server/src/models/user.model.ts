import { query } from '../config/db';

export interface User {
  id: string;
  username: string;
  password_hash: string;
  pin_hash?: string;
  full_name: string;
  role: 'admin' | 'manager' | 'cashier';
  is_active: boolean;
  last_login: Date | null;
  created_at: Date;
}

export type UserWithoutPassword = Omit<User, 'password_hash' | 'pin_hash'>;

export const UserModel = {
  async findById(id: string): Promise<User | null> {
    const result = await query<User>(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  },

  async findByUsername(username: string): Promise<User | null> {
    const result = await query<User>(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0] || null;
  },

  async findAll(): Promise<UserWithoutPassword[]> {
    const result = await query<UserWithoutPassword>(
      'SELECT id, username, full_name, role, is_active, last_login, created_at FROM users ORDER BY created_at DESC'
    );
    return result.rows;
  },

  async findByPinMatch(plainPin: string, compareFn: (plain: string, hash: string) => Promise<boolean>): Promise<User | null> {
    const result = await query<User>('SELECT * FROM users WHERE is_active = true AND pin_hash IS NOT NULL');
    for (const user of result.rows) {
      if (user.pin_hash && await compareFn(plainPin, user.pin_hash)) {
        return user;
      }
    }
    return null;
  },

  async create(data: {
    username: string;
    password_hash: string;
    full_name: string;
    role: string;
  }): Promise<UserWithoutPassword> {
    const result = await query<UserWithoutPassword>(
      `INSERT INTO users (username, password_hash, full_name, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, full_name, role, is_active, last_login, created_at`,
      [data.username, data.password_hash, data.full_name, data.role]
    );
    return result.rows[0];
  },

  async update(id: string, data: Partial<{
    full_name: string;
    role: string;
    password_hash: string;
    pin_hash: string | null;
  }>): Promise<UserWithoutPassword | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.full_name) {
      fields.push(`full_name = $${paramIndex++}`);
      values.push(data.full_name);
    }
    if (data.role) {
      fields.push(`role = $${paramIndex++}`);
      values.push(data.role);
    }
    if (data.password_hash) {
      fields.push(`password_hash = $${paramIndex++}`);
      values.push(data.password_hash);
    }
    if (data.pin_hash !== undefined) {
      fields.push(`pin_hash = $${paramIndex++}`);
      values.push(data.pin_hash);
    }

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query<UserWithoutPassword>(
      `UPDATE users SET ${fields.join(', ')}
       WHERE id = $${paramIndex}
       RETURNING id, username, full_name, role, is_active, last_login, created_at`,
      values
    );
    return result.rows[0] || null;
  },

  async setActiveStatus(id: string, isActive: boolean): Promise<UserWithoutPassword | null> {
    const result = await query<UserWithoutPassword>(
      `UPDATE users SET is_active = $1
       WHERE id = $2
       RETURNING id, username, full_name, role, is_active, last_login, created_at`,
      [isActive, id]
    );
    return result.rows[0] || null;
  },

  async updateLastLogin(id: string): Promise<void> {
    await query('UPDATE users SET last_login = NOW() WHERE id = $1', [id]);
  },

  async count(): Promise<number> {
    const result = await query<{ count: string }>('SELECT COUNT(*) FROM users');
    return parseInt(result.rows[0].count, 10);
  },
};
