import { HomeView } from '../src/views/HomeView';
import { SEO } from '../src/components/SEO';


export default function Home({
  completedPrograms,
}: { completedPrograms?: string[] }) {
  return (
    <>
      <SEO 
        title="DSA Study Hub" 
        description="The ultimate platform to learn DSA with interactive visualizations, roadmaps, and practice questions."
      />
      <HomeView completedPrograms={completedPrograms} />
    </>
  );
}
