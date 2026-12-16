'use client';

import { LayoutGridCircles, Plus, List } from 'lucide-react';
import { usePathname } from 'next/navigation';
import NavLink from './NavLink';

function Navbar() {
  const pathname = usePathname();

  if (pathname === '/login') {
    return null;
  }

  return (
    <div
      suppressHydrationWarning
      className="fixed bg-black bottom-0 border-t-[0.5px] border-gray-400 w-full flex justify-between p-3 text-xs text-gray-400"
    >
      <NavLink href="/dashboard" icon={<LayoutGridCircles />} name="HOME" />
      <NavLink href="/log" icon={<Plus />} name="LOG" />
      <NavLink href="/history" icon={<List />} name="HISTORY" />
    </div>
  );
}

export default Navbar;
