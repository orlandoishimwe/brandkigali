export const categories = ['All', 'Strategy', 'Design', 'Growth']

export const services = [
  ['Brand strategy', 'Strategy'], ['Brand voice', 'Strategy'], ['Brand management', 'Strategy'],
  ['Brand identity and design', 'Design'], ['Visual storytelling', 'Design'], ['Interactive experiences', 'Design'],
  ['Content creation', 'Growth'], ['Digital marketing', 'Growth'],
].map(([name, category]) => ({ name, category }))
