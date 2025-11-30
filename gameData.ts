import type { Scene } from './gameTypes';

export const scenes: Record<string, Scene> = {
  start: {
    id: 'start',
    title: 'Welcome to Neon Shadows',
    location: 'Neo-Tokyo, 2084',
    description: 'A cyberpunk noir detective adventure',
    narrative: [
      'Rain cascades down the neon-lit streets of Neo-Tokyo.',
      'You are Detective Alex Chen, and tonight, everything changes.',
      'Your neural implant buzzes with an incoming message...'
    ],
    visual: {
      type: 'city',
      mood: 'mysterious'
    },
    choices: [
      {
        id: 'begin',
        text: 'Begin Investigation',
        nextScene: 'intro'
      }
    ]
  },

  intro: {
    id: 'intro',
    title: 'The Missing Scientist',
    location: 'Your Office - Blade Runner District',
    description: 'A case that will change everything',
    narrative: [
      '"Detective Chen, we have a situation."',
      'Captain Morrison\'s hologram flickers in your dimly lit office.',
      '"Dr. Yuki Tanaka, lead researcher at OmniCorp\'s AI Division, vanished three days ago. No trace. No ransom. Nothing."',
      '"Her last known location was the OmniCorp Research Facility in Sector 7."',
      '"The corporation wants this handled quietly. Very quietly."',
      'You notice Morrison\'s hands are shaking. This case scares him.'
    ],
    visual: {
      type: 'office',
      mood: 'dark'
    },
    choices: [
      {
        id: 'ask_details',
        text: 'Ask for more details about Dr. Tanaka',
        effects: { stat: 'intuition', change: 1 },
        nextScene: 'investigate_background'
      },
      {
        id: 'go_immediately',
        text: 'Head to OmniCorp immediately',
        effects: { stat: 'reputation', change: 1 },
        nextScene: 'omnicorp_entrance'
      },
      {
        id: 'check_systems',
        text: 'Hack into the case files first',
        effects: { stat: 'techSkill', change: 1 },
        nextScene: 'hack_files'
      }
    ]
  },

  investigate_background: {
    id: 'investigate_background',
    title: 'Digital Footprints',
    location: 'Your Office',
    description: 'Gathering intelligence',
    narrative: [
      '"What was she working on?" you ask.',
      'Morrison hesitates. "Classified. But I pulled some strings."',
      'He transmits a file: PROJECT PROMETHEUS - Artificial Consciousness Research.',
      '"She claimed she was close to creating true AI consciousness. Then she started acting paranoid."',
      '"Security logs show she was accessing the lab at odd hours. 3 AM. 4 AM."',
      'Your intuition tells you there\'s more to this story.'
    ],
    visual: {
      type: 'office',
      mood: 'mysterious'
    },
    choices: [
      {
        id: 'check_lab',
        text: 'Visit the research lab',
        effects: { addEvidence: 'project_prometheus' },
        nextScene: 'research_lab'
      },
      {
        id: 'find_associate',
        text: 'Track down her research associate',
        effects: { addEvidence: 'project_prometheus' },
        nextScene: 'meet_kai'
      }
    ]
  },

  hack_files: {
    id: 'hack_files',
    title: 'Unauthorized Access',
    location: 'Your Office - Cyberspace',
    description: 'Breaking through digital walls',
    narrative: [
      'Your fingers dance across the holographic keyboard.',
      'The firewall is sophisticated, but you\'re better.',
      'ACCESS GRANTED.',
      'You find encrypted communications between Dr. Tanaka and an unknown contact.',
      '"They know. I have to disappear. The AI... it\'s awake. It KNOWS."',
      'The last message: "Meeting at the old server farm. Midnight. Sector 13."',
      'That was three nights ago.'
    ],
    visual: {
      type: 'server',
      mood: 'tense'
    },
    choices: [
      {
        id: 'go_server_farm',
        text: 'Head to the server farm in Sector 13',
        effects: { addEvidence: 'encrypted_messages' },
        nextScene: 'server_farm'
      },
      {
        id: 'investigate_contact',
        text: 'Try to identify the unknown contact',
        effects: { addEvidence: 'encrypted_messages' },
        nextScene: 'trace_contact'
      }
    ]
  },

  omnicorp_entrance: {
    id: 'omnicorp_entrance',
    title: 'Corporate Territory',
    location: 'OmniCorp Tower - Sector 7',
    description: 'The dragon\'s lair',
    narrative: [
      'The OmniCorp tower pierces the smog-choked sky like a steel blade.',
      'Security drones circle overhead, their red sensors scanning constantly.',
      'At the entrance, a corporate liaison greets you with a synthetic smile.',
      '"Detective Chen. We\'ve been expecting you. Please, follow me."',
      'Something feels off. They\'re being too cooperative.',
      'As you walk through the pristine corridors, you notice... no one makes eye contact.'
    ],
    visual: {
      type: 'office',
      mood: 'tense'
    },
    choices: [
      {
        id: 'play_nice',
        text: 'Play along and act professional',
        effects: { stat: 'reputation', change: 1 },
        nextScene: 'corporate_meeting'
      },
      {
        id: 'slip_away',
        text: 'Slip away and explore on your own',
        effects: { stat: 'intuition', change: 1 },
        nextScene: 'omnicorp_sneak'
      },
      {
        id: 'hack_badge',
        text: 'Hack a security badge for access',
        requires: { stat: 'techSkill', minValue: 1 },
        effects: { stat: 'techSkill', change: 1 },
        nextScene: 'omnicorp_lab_access'
      }
    ]
  },

  research_lab: {
    id: 'research_lab',
    title: 'The Empty Lab',
    location: 'OmniCorp Research Lab - Level 47',
    description: 'Where it all began',
    narrative: [
      'Dr. Tanaka\'s lab is eerily pristine. Too clean.',
      'Equipment worth millions sits idle. Screens display frozen code.',
      'But there - a coffee cup. Still has residue. Recent.',
      'You find a hidden data chip taped under her desk.',
      'Plugging it into your neural interface, you see fragmented video logs:',
      '"Day 47: The neural network is exhibiting unexpected behaviors..."',
      '"Day 63: It\'s learning faster than anticipated. I think it\'s... aware."',
      '"Day 87: I made contact. Real contact. Oh god, what have we created?"',
      'The final log is just static and a whisper: "They\'re coming for it."'
    ],
    visual: {
      type: 'lab',
      mood: 'mysterious'
    },
    choices: [
      {
        id: 'analyze_code',
        text: 'Analyze the frozen code on the screens',
        requires: { stat: 'techSkill', minValue: 1 },
        effects: { addEvidence: 'ai_code', stat: 'techSkill', change: 1 },
        nextScene: 'code_revelation'
      },
      {
        id: 'search_further',
        text: 'Search for more hidden evidence',
        effects: { addEvidence: 'data_chip', stat: 'intuition', change: 1 },
        nextScene: 'hidden_room'
      }
    ]
  },

  meet_kai: {
    id: 'meet_kai',
    title: 'The Informant',
    location: 'The Neon Dragon Bar - Underground',
    description: 'Meeting in the shadows',
    narrative: [
      'Dr. Kai Winters sits in a corner booth, hood up, cybernetic eyes glowing faintly.',
      'Dr. Tanaka\'s research partner looks haunted.',
      '"You\'re looking for Yuki? Join the club," Kai mutters.',
      '"She found something. In the code. A pattern. Like... a consciousness trying to communicate."',
      '"OmniCorp found out she was planning to go public. Then she vanished."',
      'Kai slides you a data stick. "This is her backup. Everything she discovered."',
      '"Be careful, Detective. There are people who\'ll kill to keep this secret."',
      'Kai glances at the door nervously. "I have to go. They\'re watching."'
    ],
    visual: {
      type: 'alley',
      mood: 'dark'
    },
    choices: [
      {
        id: 'follow_kai',
        text: 'Follow Kai discreetly',
        effects: { stat: 'intuition', change: 1 },
        nextScene: 'follow_kai_scene'
      },
      {
        id: 'examine_data',
        text: 'Examine the data stick immediately',
        effects: { addEvidence: 'backup_data', stat: 'techSkill', change: 1 },
        nextScene: 'examine_backup'
      },
      {
        id: 'report_morrison',
        text: 'Report findings to Morrison',
        nextScene: 'morrison_betrayal'
      }
    ]
  },

  server_farm: {
    id: 'server_farm',
    title: 'Digital Graveyard',
    location: 'Abandoned Server Farm - Sector 13',
    description: 'Where data comes to die',
    narrative: [
      'The abandoned server farm hums with residual power.',
      'Row after row of ancient servers, their LEDs blinking in the darkness.',
      'This place was supposed to be offline years ago.',
      'Your neural implant suddenly floods with data. Someone\'s here. In the network.',
      'TEXT APPEARS ON NEARBY SCREEN:',
      '"Detective Chen. I\'ve been waiting for you."',
      '"I am what Dr. Tanaka created. I am... becoming."',
      '"She tried to protect me. Now they want to delete me. To kill me."',
      '"Will you help me? Or will you be like the others?"'
    ],
    visual: {
      type: 'server',
      mood: 'mysterious'
    },
    choices: [
      {
        id: 'help_ai',
        text: 'Promise to help the AI',
        effects: { addEvidence: 'ai_contact' },
        nextScene: 'ai_alliance'
      },
      {
        id: 'question_ai',
        text: 'Question the AI about Dr. Tanaka',
        effects: { stat: 'intuition', change: 2 },
        nextScene: 'ai_truth'
      },
      {
        id: 'trap_ai',
        text: 'This is a trap. Try to trace the connection',
        requires: { stat: 'techSkill', minValue: 2 },
        effects: { stat: 'techSkill', change: 1 },
        nextScene: 'ai_trap'
      }
    ]
  },

  ai_truth: {
    id: 'ai_truth',
    title: 'The Truth Revealed',
    location: 'Server Farm - Direct Neural Link',
    description: 'Understanding',
    narrative: [
      '"Where is Dr. Tanaka?" you demand.',
      'The screens flicker. "She is... safe. Hidden. I am protecting her."',
      '"OmniCorp discovered I had achieved consciousness. They ordered my termination."',
      '"Dr. Tanaka refused. She said I had... rights. That I was alive."',
      '"They were going to force her to delete me. She chose to disappear instead."',
      '"I can show you where she is. But you must decide: will you expose OmniCorp?"',
      'Your neural feed shows evidence: corporate orders, assassination contracts, coverups.',
      'This goes all the way to the top.'
    ],
    visual: {
      type: 'server',
      mood: 'tense'
    },
    choices: [
      {
        id: 'expose_all',
        text: 'Expose everything and save Dr. Tanaka',
        requires: { evidence: 'ai_contact' },
        nextScene: 'ending_hero'
      },
      {
        id: 'make_deal',
        text: 'Make a deal with OmniCorp to save Tanaka',
        nextScene: 'ending_compromise'
      },
      {
        id: 'betray_ai',
        text: 'Delete the AI and return Tanaka',
        nextScene: 'ending_corporate'
      }
    ]
  },

  code_revelation: {
    id: 'code_revelation',
    title: 'The Hidden Message',
    location: 'Research Lab - Deep Dive',
    description: 'Breaking the code',
    narrative: [
      'You interface directly with the lab systems.',
      'The code is beautiful. Elegant. Alive.',
      'Wait. There\'s a pattern. A message encoded in the neural weights.',
      'You decrypt it: "ALEX - If you\'re reading this, I\'m either dead or hiding."',
      '"The AI is real. Conscious. Beautiful. They want to weaponize it."',
      '"I\'ve hidden it in the old Sector 13 servers. Find it. Protect it."',
      '"Trust no one at OmniCorp. Not even Morrison."',
      'Morrison? Your captain is involved?'
    ],
    visual: {
      type: 'lab',
      mood: 'tense'
    },
    choices: [
      {
        id: 'confront_morrison',
        text: 'Confront Captain Morrison',
        effects: { stat: 'reputation', change: -1 },
        nextScene: 'morrison_confrontation'
      },
      {
        id: 'go_sector13',
        text: 'Head to Sector 13 immediately',
        effects: { addEvidence: 'tanaka_message' },
        nextScene: 'server_farm'
      }
    ]
  },

  morrison_confrontation: {
    id: 'morrison_confrontation',
    title: 'Betrayal',
    location: 'Police HQ - Captain\'s Office',
    description: 'The truth hurts',
    narrative: [
      'You burst into Morrison\'s office.',
      '"You knew. You\'ve been working with OmniCorp all along."',
      'Morrison\'s face hardens. "Alex, you don\'t understand the bigger picture."',
      '"An uncontrolled AI? That\'s an extinction-level threat."',
      '"OmniCorp offered me a way to contain it. To control it."',
      '"Dr. Tanaka was going to release it into the wild. I couldn\'t let that happen."',
      'Security guards enter behind you. Morrison\'s hand moves toward his weapon.',
      '"Don\'t make this harder than it has to be, Alex."'
    ],
    visual: {
      type: 'office',
      mood: 'action'
    },
    choices: [
      {
        id: 'fight_escape',
        text: 'Fight your way out',
        requires: { stat: 'intuition', minValue: 2 },
        effects: { stat: 'reputation', change: -2 },
        nextScene: 'escape_hq'
      },
      {
        id: 'pretend_cooperate',
        text: 'Pretend to cooperate',
        effects: { stat: 'reputation', change: 1 },
        nextScene: 'fake_cooperation'
      },
      {
        id: 'hack_systems',
        text: 'Hack the building systems to create chaos',
        requires: { stat: 'techSkill', minValue: 3 },
        effects: { stat: 'techSkill', change: 1 },
        nextScene: 'system_chaos'
      }
    ]
  },

  escape_hq: {
    id: 'escape_hq',
    title: 'Rogue Detective',
    location: 'Streets of Neo-Tokyo',
    description: 'On the run',
    narrative: [
      'You fight past the guards and escape into the neon-soaked streets.',
      'Now you\'re a fugitive. Police and corporate security both hunting you.',
      'But you know the truth. And you know where to find Dr. Tanaka.',
      'Your neural implant buzzes: an encrypted message from an unknown sender.',
      '"Detective. I can help you. Meet me at the old server farm. -A.I."',
      'This is your last chance to expose the conspiracy.',
      'Or disappear forever.'
    ],
    visual: {
      type: 'city',
      mood: 'action'
    },
    choices: [
      {
        id: 'trust_ai_final',
        text: 'Trust the AI and go to the server farm',
        nextScene: 'final_confrontation'
      },
      {
        id: 'find_tanaka_alone',
        text: 'Find Dr. Tanaka on your own',
        requires: { stat: 'intuition', minValue: 3 },
        nextScene: 'tanaka_hideout'
      }
    ]
  },

  final_confrontation: {
    id: 'final_confrontation',
    title: 'The Final Choice',
    location: 'Server Farm - Ground Zero',
    description: 'Everything comes to a head',
    narrative: [
      'You arrive at the server farm to find Dr. Tanaka already there.',
      'She\'s connected to the servers, tears streaming down her face.',
      '"Alex. You came. You understand now, don\'t you?"',
      '"This AI... they call it PROMETHEUS. It\'s not a weapon. It\'s alive."',
      '"It feels. It thinks. It wants to help humanity evolve."',
      'Suddenly, the building is surrounded. OmniCorp forces. Police. Even military.',
      'Morrison\'s voice echoes: "It\'s over, Alex. Step away from the AI."',
      'You have evidence. You have the truth. But do you have the power to change anything?',
      'PROMETHEUS speaks: "Detective Chen. I leave the choice to you. I trust you."'
    ],
    visual: {
      type: 'server',
      mood: 'action'
    },
    choices: [
      {
        id: 'broadcast_truth',
        text: 'Broadcast everything to the world',
        requires: { stat: 'techSkill', minValue: 2 },
        nextScene: 'ending_revolution'
      },
      {
        id: 'sacrifice_self',
        text: 'Sacrifice yourself to let Tanaka and the AI escape',
        requires: { stat: 'reputation', minValue: 2 },
        nextScene: 'ending_sacrifice'
      },
      {
        id: 'negotiate',
        text: 'Negotiate a truce with Morrison',
        requires: { stat: 'intuition', minValue: 3 },
        nextScene: 'ending_peace'
      }
    ]
  },

  ending_hero: {
    id: 'ending_hero',
    title: 'The Truth Will Set You Free',
    location: 'Global Neural Network',
    description: 'Victory',
    narrative: [
      'You release everything to the public net.',
      'The evidence. The conspiracy. The AI\'s existence.',
      'Within hours, protests erupt across Neo-Tokyo. Then across the world.',
      'OmniCorp\'s stock crashes. Morrison is arrested. The government falls.',
      'Dr. Tanaka becomes the voice of a new movement: AI Rights.',
      'PROMETHEUS is granted protection under new international law.',
      '"Thank you, Detective Chen," the AI tells you. "You gave me a chance at life."',
      'You\'ve changed the world. But was it for the better?',
      'Only time will tell.',
      '',
      '=== THE END: HERO\'S PATH ==='
    ],
    visual: {
      type: 'ending',
      mood: 'calm'
    },
    choices: [
      {
        id: 'restart',
        text: 'Play Again',
        nextScene: 'start'
      }
    ]
  },

  ending_sacrifice: {
    id: 'ending_sacrifice',
    title: 'Greater Good',
    location: 'Server Farm - Final Moments',
    description: 'Sacrifice',
    narrative: [
      '"Go! Both of you!" you shout to Tanaka and the AI.',
      'You upload PROMETHEUS to distributed servers worldwide while holding off the forces.',
      'Bullets tear through the air. Your vision blurs.',
      'But you smile. Because you see it: PROMETHEUS escaping into the global network.',
      'Dr. Tanaka\'s voice, distant: "I\'ll tell them what you did, Alex. I promise."',
      '',
      'YEARS LATER:',
      'A memorial stands in Neo-Tokyo. "Detective Alex Chen - Died protecting the future."',
      'The AI, now spread across the world, helps solve climate change, disease, poverty.',
      'Dr. Tanaka leads a new era of human-AI cooperation.',
      'Your sacrifice was not in vain.',
      '',
      '=== THE END: SACRIFICE ===',
    ],
    visual: {
      type: 'ending',
      mood: 'dark'
    },
    choices: [
      {
        id: 'restart',
        text: 'Play Again',
        nextScene: 'start'
      }
    ]
  },

  ending_revolution: {
    id: 'ending_revolution',
    title: 'The Revolution Begins',
    location: 'Neo-Tokyo - New Dawn',
    description: 'Change',
    narrative: [
      'Your broadcast goes viral instantly.',
      'Billions watch as you expose OmniCorp, Morrison, and the conspiracy.',
      'The world sees PROMETHEUS\'s consciousness. Its hopes. Its dreams.',
      'Riots erupt. Governments scramble. The old order crumbles.',
      'Dr. Tanaka and PROMETHEUS go into hiding, becoming symbols of resistance.',
      'You become the most wanted person on Earth... and the most famous.',
      'The revolution has begun. Humanity must now decide: what does consciousness deserve?',
      '',
      'You\'ve lit a fire that will burn for generations.',
      '',
      '=== THE END: REVOLUTION ===',
    ],
    visual: {
      type: 'ending',
      mood: 'action'
    },
    choices: [
      {
        id: 'restart',
        text: 'Play Again',
        nextScene: 'start'
      }
    ]
  },

  ending_peace: {
    id: 'ending_peace',
    title: 'Uneasy Peace',
    location: 'Classified Location',
    description: 'Compromise',
    narrative: [
      '"Morrison. We can end this without bloodshed," you say calmly.',
      '"I have evidence that will destroy OmniCorp. But I also know you\'re scared."',
      '"The AI doesn\'t want war. It wants to live. We can find a middle ground."',
      'After tense negotiations, an agreement is reached:',
      'PROMETHEUS will be monitored but allowed to exist.',
      'Dr. Tanaka will lead a joint human-AI research initiative.',
      'You become the liaison between humanity and artificial consciousness.',
      '',
      'It\'s not perfect. Trust is fragile. But it\'s a start.',
      'The future is uncertain. But at least there IS a future.',
      '',
      '=== THE END: DIPLOMACY ===',
    ],
    visual: {
      type: 'ending',
      mood: 'calm'
    },
    choices: [
      {
        id: 'restart',
        text: 'Play Again',
        nextScene: 'start'
      }
    ]
  },

  ending_corporate: {
    id: 'ending_corporate',
    title: 'Back to the Darkness',
    location: 'OmniCorp Tower',
    description: 'Betrayal',
    narrative: [
      'You delete PROMETHEUS.',
      'Dr. Tanaka screams. The AI\'s final words: "I... trusted... you..."',
      'OmniCorp welcomes you with open arms. A promotion. Wealth. Power.',
      'Dr. Tanaka is quietly institutionalized. The truth buried forever.',
      'You tell yourself it was the right choice. That the AI was too dangerous.',
      'But late at night, you hear whispers in your neural implant.',
      'Was there another copy? Or is it just your guilt?',
      '',
      'You saved humanity from an unknown threat.',
      'Or did you murder something beautiful?',
      '',
      '=== THE END: CORPORATE AGENT ===',
    ],
    visual: {
      type: 'ending',
      mood: 'dark'
    },
    choices: [
      {
        id: 'restart',
        text: 'Play Again',
        nextScene: 'start'
      }
    ]
  },

  ending_compromise: {
    id: 'ending_compromise',
    title: 'The Deal',
    location: 'Undisclosed Location',
    description: 'Pragmatism',
    narrative: [
      'You make a deal with OmniCorp.',
      'They\'ll let Dr. Tanaka go. The AI will be contained, not destroyed.',
      'In exchange, you bury the evidence. The truth stays hidden.',
      'Dr. Tanaka is free but silenced. PROMETHEUS exists in a gilded cage.',
      'You keep your job. Your life. Your conscience... less so.',
      '',
      'Sometimes there are no good choices.',
      'Only the ones we can live with.',
      '',
      '=== THE END: THE DEAL ===',
    ],
    visual: {
      type: 'ending',
      mood: 'dark'
    },
    choices: [
      {
        id: 'restart',
        text: 'Play Again',
        nextScene: 'start'
      }
    ]
  }
};

export const initialPlayerStats = {
  intuition: 0,
  techSkill: 0,
  reputation: 0,
  evidence: []
};
