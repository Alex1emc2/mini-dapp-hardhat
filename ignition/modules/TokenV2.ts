import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("TokenV2", (m) => {
  const tokenV2 = m.contract("TokenV2", [1_000_000_000]);

  return { tokenV2 };
});
