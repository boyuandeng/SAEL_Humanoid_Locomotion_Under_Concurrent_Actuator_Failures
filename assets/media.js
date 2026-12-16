// Only enter reviewed, anonymized clips here. All paths are relative to media/.
// Each stem names MP4 and WebM versions. Optional simulation posters are configured per case.
const media = {
  F4: { poster: true, sim: 'f4-sim', real: ['f4-real-1', 'f4-real-2', 'f4-real-3'] },
  F5: { poster: true, sim: 'f5-sim', real: ['f5-real-1', 'f5-real-2', 'f5-real-3'] },
  F6: { sim: 'f6-sim', real: ['f6-real-1', 'f6-real-2', 'f6-real-3'] },
  F7: { sim: 'f7-sim', real: ['f7-real-1', 'f7-real-2', 'f7-real-3'] },
  F8: { sim: 'f8-sim', real: ['f8-real-1', 'f8-real-2', 'f8-real-3'] }
};
