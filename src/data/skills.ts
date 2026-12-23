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
    description: 'I build responsive interfaces with HTML, CSS, JavaScript, Bootstrap and React.',
    items: ['React', 'JavaScript', 'HTML', 'CSS', 'Bootstrap', 'Responsive design'],
  },
  {
    title: 'Backend',
    icon: 'backend',
    description: 'I’m learning to build REST APIs with Node.js and Express and work with MongoDB through my MERN training.',
    items: ['Node.js (learning)', 'Express (learning)', 'REST APIs (learning)', 'MongoDB (learning)'],
  },
  {
    title: 'Product and workflow',
    icon: 'product',
    description: 'I practice reusable component design, track changes with Git and GitHub, and test layouts across screen sizes.',
    items: ['Git', 'GitHub', 'VS Code', 'Component design', 'Debugging', 'Testing'],
  },
] satisfies readonly SkillGroup[];
