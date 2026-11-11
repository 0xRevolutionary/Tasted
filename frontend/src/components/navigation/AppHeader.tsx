import { Brand } from '@/components/navigation/Brand';

export const AppHeader = () => (
  <header className="sticky top-0 z-30 w-full border-b border-[#dbdbdb] bg-[#8bbbc9]">
    <div className="mx-auto flex h-14 w-full max-w-[72rem] items-center px-4">
      <Brand />
    </div>
  </header>
);
