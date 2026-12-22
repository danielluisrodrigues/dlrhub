'use client';

export default function Imprimir() {
  return (
    <button onClick={() => window.print()} className="cursor-pointer rounded-2xl border-b-4 border-[#c9a000] bg-sol px-6 py-3 font-app text-lg text-[#3a2a00]">
      🖨️ Imprimir
    </button>
  );
}
