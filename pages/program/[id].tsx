import { ProgramView, ProgramViewProps } from '../../src/views/ProgramView';
import { useRouter } from 'next/router';
import { PageLoading } from "../../src/components/LoadingState";
import { SEO } from '../../src/components/SEO';
import { programsData } from '../../src/data/programs';


export default function ProgramPage(props: ProgramViewProps) {
  const router = useRouter();
  const { id } = router.query;
  
  if (!id) return <PageLoading />;

  const program = programsData.find(p => p.id === id);
  const title = program ? `${program.name} - ${program.category}` : "Program Details";
  const description = program 
    ? `Learn ${program.name} (${program.category}). Complexity: Time ${program.time}, Space ${program.space}. Difficulty: ${program.difficulty}.`
    : "Comprehensive implementation and explanation of this algorithm.";

  return (
    <>
      <SEO title={title} description={description} article />
      <ProgramView key={String(id)} {...props} />
    </>
  );
}
