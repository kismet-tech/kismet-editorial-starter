/**
 * Developer-owned starter copy.
 *
 * Manager-owned facts (identity, inventory, pricing, reviews, policies, and
 * media) must continue to come from Kismet. These slots exist so a fork can
 * establish its voice and owner-acquisition story without inventing API data.
 */
export const starterContent = {
    about: {
        eyebrow: 'About the local team',
        headline: 'The people behind every coastal stay.',
        introduction:
            'Use this page to explain who manages the homes, why the team knows the market, and what guests and owners can expect from a direct relationship.',
        storyHeading: 'A local operation, told in the operator’s own words.',
        story: [
            'This narrative is a developer-owned content slot until Kismet publishes a collection-level story field. Replace it with the manager’s history, service philosophy, and connection to the destination.',
            'The page structure stays neutral: the manager supplies the truth; the fork controls its presentation.',
        ],
        values: [
            {
                title: 'Local first',
                description:
                    'Describe the knowledge and relationships that come from operating in one market.',
            },
            {
                title: 'Care like an owner',
                description: 'Explain the standards used to look after each home and every stay.',
            },
            {
                title: 'Always reachable',
                description: 'Set an honest expectation for guest and homeowner communication.',
            },
        ],
        team: [
            { name: 'Team member slot 01', role: 'Leadership' },
            { name: 'Team member slot 02', role: 'Guest care' },
            { name: 'Team member slot 03', role: 'Home operations' },
        ],
    },
    propertyManagement: {
        eyebrow: 'Property management',
        headline: 'Earn more from your coastal home—without managing it alone.',
        introduction:
            'A neutral owner-acquisition page for explaining the manager’s market knowledge, care model, and approach to direct and agentic commerce.',
        pillars: [
            {
                title: 'More useful demand',
                description:
                    'Explain how direct distribution and emerging AI channels help qualified guests find the right home.',
            },
            {
                title: 'Real local care',
                description:
                    'Describe inspections, cleaning, maintenance, and the people accountable for the home.',
            },
            {
                title: 'Clear owner visibility',
                description:
                    'Set expectations for reporting, communication, and decisions the homeowner retains.',
            },
        ],
        process: [
            {
                title: 'Walkthrough and projection',
                description:
                    'Learn the home, the owner’s goals, and the market before making a recommendation.',
            },
            {
                title: 'Onboarding and launch',
                description:
                    'Prepare content, operations, pricing, and distribution without severing owner control.',
            },
            {
                title: 'Bookings and stewardship',
                description:
                    'Operate the guest journey, maintain the home, and report on outcomes.',
            },
        ],
        services: [
            'Marketing',
            'Pricing',
            'Guest screening',
            'Cleaning',
            'Maintenance',
            'Owner reporting',
        ],
        faqs: [
            {
                question: 'How is management priced?',
                answer: 'Connect manager-approved fee language here; the starter does not invent commercial terms.',
            },
            {
                question: 'Can owners still use their home?',
                answer: 'Document the manager’s actual owner-stay policy and scheduling process here.',
            },
            {
                question: 'How are payouts and statements handled?',
                answer: 'Connect the approved payout cadence and reporting details before launch.',
            },
        ],
    },
} as const;
