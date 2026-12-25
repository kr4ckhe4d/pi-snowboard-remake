import { track } from "../timeline.js";

// S08 212-239: closer; board on its edge with spray; the rider touches the cuff of the stocking;
// label lit 217-234; the camera eases back.
export default {
  id: "S08",
  cast: ["rider", "stocking"],
  fov: 32,
  cam: {
    pos: track([[212, [0.2, 0.7, 2.6]], [239, [0.4, 0.8, 3.4]]]),
    look: track([[212, [0.2, 0.65, 0]], [239, [0.3, 0.7, 0]]]),
  },
  place: { stocking: track([[212, [1.0, 0, 0.2]], [239, [1.0, 0, 0.2]]]) },
  rider: {
    pos: track([[212, [-0.2, 0, 0.5]], [239, [0.0, 0, 0.5]]]),
    lean: track([[212, 0], [222, 0.5], [231, 0.4], [239, 0]]),
  },
};
