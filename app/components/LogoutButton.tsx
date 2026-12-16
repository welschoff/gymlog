'use client';

import { LogOut } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions/auth';

export default function LogoutButton() {
  const pathname = usePathname();

  if (pathname === '/login') {
    return null;
  }

  return (
    <form action={logout} className="fixed top-4 right-4 z-10">
      <button
        type="submit"
        aria-label="Abmelden"
        title="Abmelden"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-black/70 text-highlight transition-colors hover:text-white"
      >
        <LogOut size={18} aria-hidden="true" />
      </button>
    </form>
  );
}
