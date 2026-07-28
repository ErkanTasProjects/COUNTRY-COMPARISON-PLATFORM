import { useTranslation } from 'react-i18next';
import WorldMap from '../components/ui/WorldMap';

export default function MapPage() {
  const { t } = useTranslation();

  return (
    <div className="pt-24 px-4 max-w-7xl mx-auto w-full min-h-screen pb-12 flex flex-col">
      <div className="max-w-2xl mx-auto text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">{t('nav.map')}</h1>
        <p className="text-slate-500">{t('dashboard.subtitle')}</p>
      </div>

      <div className="flex-1 w-full glass rounded-3xl p-4 shadow-xl">
        <WorldMap />
      </div>
    </div>
  );
}
