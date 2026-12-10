import fixedShorts from '@/data/fixedShorts.json';
import ShortsCaseApp from '@/components/ShortsCaseApp';
import type { ShortItem } from '@/types/shorts';

export default function HomePage() {
  return <ShortsCaseApp initialPool={fixedShorts as ShortItem[]} />;
}
