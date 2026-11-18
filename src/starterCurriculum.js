// Authored study paths. Four recorded uses grant 25 learning to the first
// eligible unlearned lesson in a source's sequence. No unlock during hydration.
export const STARTER_STUDIES={
 'Straight Punch':['Quick Footwork','Chakra Reinforcement'],
 'Shoulder Check':['Heel Pivot'],
 'Sweeping Kick':['Wrist Tap','Low Feint'],
 'Staff Strike':['Braced Thrust'],
 'Basic Slash':['Hilt Check'],
 'Hilt Check':['Prepared Draw'], 'Senbon Pin':['Double Needle'], 'Guard':['Rallying Signal','Covering Retreat'],
 'Water Splash':['Rinsing Stream'],
 'Quick Footwork':['Shoulder Check','Quiet Footfall'],
 'Rallying Signal':['Call the Opening'],
 'Gravel Rise':['Low Berm'],
 'Earthen Brace':['Gravel Rise'],'Stone Spear':['Gravel Rise'],
 'Chakra Focus':['Chakra Padding','Genjutsu Release','Anchored Step'],
 'Clone Technique':['Genjutsu Release','Chakra Padding'],
 'Steady Aim':['Dust Marker'], 'Chakra Padding':['Paper Skitter'],
 'Kunai Throw':['Steady Aim'], 'Shuriken Toss':['Steady Aim'],
 'Senbon Throw':['Steady Aim','Poisoned Senbon'],
 'Water Jet':['Water Splash','Ankle Wash'],'Water Bullet':['Water Splash'],
 'Cinder Flick':['Kindling Touch'],
 'Static Pulse':['Spark Flinch'], 'Muscle Support':['Firm Grip'],
 'Ember Shot':['Cinder Flick','Soot Wisp'],'Spark Needle':['Static Pulse'],'Static Touch':['Static Pulse'],
 'Wind Cutter':['Fan the Embers'],'Focused Gust':['Fan the Embers','Crosswind Nudge','Clearing Gust'],
 'False Sound':['Drowsy Whisper','Distracting Image'],
 'Distracting Image':['Minor Veil','Heavy Sleeves'],'Minor Veil':['Genjutsu Release','Swaying Floor'],
 'False Opening':['False Footing','Phantom Double'],
 'False Footing':['Looping Corridor'], 'Echoing Footsteps':['Distant Voice'],
 'Looping Corridor':['Fear Echo'],
 'Sensory Static':['Shattered Focus'], 'Binding Image':['Shattered Focus'],
 'Genjutsu Release':['Ally Release'],
 'Emergency Stabilization':['Field Stabilization'],
 'Field Stabilization':['Chakra Diagnostic','Mystical Palm Technique'],
 'Chakra Diagnostic':['Wound Closure','Pain Suppression (Combat Medicine)'],
 'Wound Closure':['Hemorrhage Control'], 'Mystical Palm Technique':['Chakra Scalpel: Precision'],
 'Healing Palm':['Burn Treatment','Poison Purge','Steadying Touch','Nerve Release','Mobility Recovery','Strength Recovery','Clear Sight','Guard Recovery','Warming Touch','Muscle Support','Numbing Touch']
};
export const STARTER_NEW_LESSONS=[...new Set(Object.values(STARTER_STUDIES).flat())];


