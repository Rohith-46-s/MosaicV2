import { Devvit } from "@devvit/public-api";
import App from "./client/game/App";

Devvit.configure({
  redditAPI: true,
});

Devvit.addCustomPostType({
  name: "PUZZORA",
  render: (context) => {
    return <App context={context} />;
  },
});

export default Devvit;
