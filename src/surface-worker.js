import { createRenderer } from "./surface.js";

let render;
self.onmessage = ({ data }) => {
  if (data.canvas) {
    render = createRenderer(data.canvas, data.bank, data.roll);
    return;
  }
  render(data);
  self.postMessage(null);
};
