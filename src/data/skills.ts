export type SkillGroup = Readonly<{
  title: string;
  icon: 'code' | 'backend' | 'product';
  description: string;
  items: readonly string[];
}>;

export const skillGroups = [
  {
    title: 'Frontend',
    icon: 'code',
    description: 'I use React and Next.js to build responsive pages that work with touch and keyboard controls.',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'CSS', 'Bootstrap', 'Motion', 'Accessibility'],
  },
  {
    title: 'Backend',
    icon: 'backend',
    description: 'I build REST endpoints with Node.js and Express, validate input and save data in a database.',
    items: ['Node.js', 'Express', 'REST APIs', 'PostgreSQL', 'Supabase', 'Auth flows'],
  },
  {
    title: 'Product and workflow',
    icon: 'product',
    description: 'I break designs into reusable components, track changes in Git and test layouts across screen sizes.',
    items: ['Git', 'GitHub', 'Component design', 'Debugging', 'Performance tuning', 'Testing'],
  },
] satisfies readonly SkillGroup[];
