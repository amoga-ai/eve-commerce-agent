import { eveChannel } from "eve/channels/eve";
import { localDev, placeholderAuth, vercelOidc, verifyHttpBasic } from "eve/channels/auth";
import { accessScopeForUser, localDeveloperUserId } from "@/lib/auth/scope";

const authenticateLocalDev = localDev();

// Until the chat sends signed per-user tokens, every basic-auth caller acts as this one shopper.
const DEMO_SHOPPER_ID = "amoga:demo-shopper";

export default eveChannel({
  auth: [
    vercelOidc(),
    async (request) => {
      const local = await authenticateLocalDev(request);
      if (!local) return null;
      const scope = accessScopeForUser(localDeveloperUserId);
      return {
        ...local,
        allowAgentInfo: true,
        allowToolStubs: true,
        attributes: { ...local.attributes, conversationChannel: "local", workspaceId: scope.workspaceId },
        issuer: "evey-local",
        principalId: scope.userId,
        principalType: "user" as const,
      };
    },
    async (request) => {
      const result = verifyHttpBasic(request.headers.get("authorization"), {
        username: process.env.AGENT_USER ?? "",
        password: process.env.AGENT_PASSWORD ?? "",
      });
      if (!result.ok) return null;
      const scope = accessScopeForUser(DEMO_SHOPPER_ID);
      return {
        ...result.sessionAuth,
        attributes: {
          ...result.sessionAuth.attributes,
          conversationChannel: "local",
          workspaceId: scope.workspaceId,
        },
        issuer: "amoga-basic",
        principalId: scope.userId,
        principalType: "user" as const,
      };
    },
    placeholderAuth(),
  ],
});