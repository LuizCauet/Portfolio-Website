import { order, card } from "./src/cards.js";

// Keep project links and evidence in the HTML served to readers without JavaScript.
export default {
  plugins: [{
    name: "portfolio-cards",
    transformIndexHtml(html) {
      return html.replace("<!-- project cards -->", order.map(id => card(id, true)).join(""));
    },
  }],
};
