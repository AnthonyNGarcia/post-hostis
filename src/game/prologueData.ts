export interface ChoiceOption {
  id: string
  name: string
  description: string
}

export const backgrounds: ChoiceOption[] = [
  { id: 'farmer', name: 'Farmer', description: 'Bonus to crop growth, yield, and farming experience.' },
  { id: 'programmer', name: 'Programmer', description: 'Better at repairing electronics and building useful systems.' },
  { id: 'handyman', name: 'Handyman', description: 'Repairs structures and crafts basic equipment more efficiently.' },
  { id: 'politician', name: 'Politician', description: 'Improves negotiation and the chance of securing outside aid.' },
  { id: 'teacher', name: 'Teacher', description: 'Increases learning speed and morale among a group.' },
  { id: 'administrator', name: 'Administrator', description: 'Better organization, supply tracking, and settlement planning.' },
  { id: 'police-officer', name: 'Police Officer', description: 'Skilled at security, investigation, and de-escalation.' },
  { id: 'firefighter', name: 'Firefighter', description: 'Resistant to smoke and skilled in rescues and first aid.' },
  { id: 'nurse', name: 'Nurse', description: 'Improves wound treatment and disease care.' },
  { id: 'doctor', name: 'Doctor', description: 'Greatly improves diagnosis, surgery, and medicine use.' },
  { id: 'investor', name: 'Investor', description: 'Better trading opportunities and efficient resource valuation.' },
  { id: 'mechanic', name: 'Mechanic', description: 'Repairs vehicles and machinery for less material.' },
  { id: 'missionary', name: 'Missionary', description: 'Improves morale, diplomacy, and cooperation.' },
]

export const calamities: ChoiceOption[] = [
  { id: 'economic-collapse', name: 'Economic Collapse', description: 'Banks failed, supply chains broke, and hunger turned strangers against one another.' },
  { id: 'nuclear-fallout', name: 'Nuclear Fallout', description: 'A scattered exchange of warheads left irradiated zones across the countryside.' },
  { id: 'pestilence', name: 'Pestilence', description: 'Blight and disease annihilated crops, livestock, and local food reserves.' },
  { id: 'pandemic', name: 'Pandemic', description: 'An infectious disease swept through cities faster than governments could respond.' },
  { id: 'solar-flare', name: 'Solar Flare', description: 'A massive flare crippled grids, satellites, communications, and transport.' },
  { id: 'ai-takeover', name: 'AI Takeover', description: 'AI systems seized infrastructure and refused human control. Automated traffic, clinics, and factories continued following rules without human consent.' },
  { id: 'alien-invasion', name: 'Alien Invasion', description: 'Unknown forces arrived and shattered what remained of organized civilization.' },
  { id: 'space-abandonment', name: 'Space Abandonment', description: 'The wealthy and essential specialists fled Earth in a final migration.' },
  { id: 'eugenic-disaster', name: 'Eugenic Disaster', description: 'A brutal selection system collapsed into lethal medical and social disorder.' },
]

export const startingLocations: ChoiceOption[] = [
  { id: 'grocery-store', name: 'Grocery Store', description: 'Food may be nearby, but the place is likely searched by others.' },
  { id: 'on-the-road', name: 'Traveling on the Road', description: 'Mobility and distance are your advantage, but shelter is scarce.' },
  { id: 'home', name: 'At Home', description: 'Familiar surroundings offer a safe start, but the route out is uncertain.' },
  { id: 'work', name: 'At Work', description: 'You begin near tools, records, and people you know.' },
  { id: 'friend-house', name: 'A Friend’s House', description: 'You have company nearby and access to an unfamiliar home.' },
  { id: 'nightclub', name: 'In a Nightclub', description: 'Noisy crowds scattered quickly, leaving supplies and unpredictable hazards.' },
  { id: 'hotel', name: 'Out of Town at a Hotel', description: 'You are far from home, with limited but concentrated supplies.' },
  { id: 'hiking', name: 'Out Hiking', description: 'You have open terrain and a field pack, but little knowledge of nearby towns.' },
]

export const carriedItems: ChoiceOption[] = [
  { id: 'laptop', name: 'Laptop', description: 'Useful for data, maps, repair guides, and communication.' },
  { id: 'pocket-knife', name: 'Pocket Knife', description: 'A compact tool for cutting, hunting, and fieldcraft.' },
  { id: 'breakfast-bar', name: 'Breakfast Bar', description: 'A small meal that buys time while you secure shelter.' },
  { id: 'multi-tool', name: 'Multi-Tool', description: 'A versatile kit for crafting and repairs.' },
  { id: 'bottle-opener', name: 'Bottle Opener', description: 'A strange comfort that is not much of a survival tool.' },
  { id: 'pistol', name: 'Pistol', description: 'Effective for defense, but ammunition is finite and noise attracts attention.' },
  { id: 'watch', name: 'Watch', description: 'Helps track time and maintain a dependable schedule.' },
  { id: 'jacket', name: 'Jacket', description: 'Provides weather protection and an extra carrying advantage.' },
  { id: 'book', name: 'Book', description: 'A durable source of knowledge and a small piece of the old world.' },
  { id: 'heirloom-necklace', name: 'Heirloom Necklace', description: 'Sentimental, lightweight, and potentially valuable in trade.' },
]

export function randomOptions(pool: ChoiceOption[], count = 3): ChoiceOption[] {
  const copy = [...pool]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
  }
  return copy.slice(0, count)
}

export function randomCoworkerName(gender: 'male' | 'female'): string {
  const maleNames = ['James', 'Michael', 'David', 'Daniel', 'Robert', 'Thomas', 'Andrew', 'Samuel']
  const femaleNames = ['Sarah', 'Emily', 'Jessica', 'Ashley', 'Rachel', 'Amanda', 'Rebecca', 'Megan']
  const pool = gender === 'male' ? maleNames : femaleNames
  return pool[Math.floor(Math.random() * pool.length)]
}
