// Per-avatar behaviour settings the model file itself doesn't carry. A model can declare its own in its header
// (rig.behaviour: noControls, speakingCaps; Ash, Basalt, Thrag and Velisse do), and the behaviour module merges those under a page's
// config by itself. This table is for faces whose settings come from the editor's notes instead of the file.
//
// sofia: her smile is capped at 0.25 while she speaks, as the OpenIris Editor's checks for her (G6, G7) ask. A full
// smile and the mouth shapes of speech together pull her lips too far.
//
// Used by examples/agent-server/stage.js (so the phone, room, fillers, reflex, agent and mouth-driver pages get it)
// and by examples/basic/index.html and grid.html. A page's own config still wins: this goes under it.
const CONFIG = {
  sofia: { speakingCaps: { smile: 0.25 } },
};

export const behaviourConfigFor = avatarId => CONFIG[avatarId] || {};
