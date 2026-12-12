import { HomeView } from '../src/views/HomeView';
import { SEO } from '../src/components/SEO';


export default function Home({
  completedPrograms, progressReady,
}: { completedPrograms?: string[]; progressReady: boolean }) {
  return (
    <>
      <SEO 
        title="DSA Study Hub" 
        description="The ultimate platform to learn DSA with interactive visualizations, roadmaps, and practice questions."
      />
      <HomeView ready={progressReady} completedPrograms={completedPrograms} />
    </>
  );
}
