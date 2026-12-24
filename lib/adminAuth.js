import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '@/lib/jwt-secret';
import { NextResponse } from 'next/server';

/**
 * Verifies admin_token cookie and returns the decoded admin user.
 * Returns null if not authenticated or not an admin/manager.
 */
export async function getAdminUser() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get('admin_token')?.value;
        if (!token) return null;

        const decoded = jwt.verify(token, getJwtSecret());
        if (decoded.role !== 'admin' && decoded.role !== 'manager') return null;
        return decoded;
    } catch {
        return null;
    }
}

/**
 * Guard wrapper — call at the top of any admin API handler.
 * Returns a 401 response if not authorized, or null if authorized.
 * Usage:
 *   const denied = await requireAdmin();
 *   if (denied) return denied;
 */
export async function requireAdmin() {
    const admin = await getAdminUser();
    if (!admin) {
        return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 401 }
        );
    }
    return null; // authorized
}
