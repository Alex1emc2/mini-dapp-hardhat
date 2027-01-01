# Sample Hardhat 3 Project (`mocha` and `ethers`)

This project showcases a Hardhat 3 project using `mocha` for tests and the `ethers` library for Ethereum interactions.

To learn more about Hardhat 3, please visit the [Getting Started guide](https://hardhat.org/docs/getting-started#getting-started-with-hardhat-3). To share your feedback, join our [Hardhat 3](https://hardhat.org/hardhat3-telegram-group) Telegram group or [open an issue](https://github.com/NomicFoundation/hardhat/issues/new) in our GitHub issue tracker.

## Project Overview

This example project includes:

- A simple Hardhat configuration file.
- Foundry-compatible Solidity unit tests.
- TypeScript integration tests using `mocha` and ethers.js
- Examples demonstrating how to connect to different types of networks, including locally simulating OP mainnet.

## Deployed Contracts (Sepolia Testnet)

| Contract | Address                                      | Explorer                                                                                             |
| :------- | :------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
| Counter  | `0x59A1a623a04C09Ddb8A31fd0F278d7a31F2b730b` | [View on Etherscan](https://sepolia.etherscan.io/address/0x59A1a623a04C09Ddb8A31fd0F278d7a31F2b730b) |
| Voting   | `0x1c7b65c84DAC04A4a5D7A6A5104Ac2DE2E811033` | [View on Etherscan](https://sepolia.etherscan.io/address/0x1c7b65c84DAC04A4a5D7A6A5104Ac2DE2E811033) |
| Token    | `0xAc3eC069435607c1e8b9f7FC4A59a79D21D16386` | [View on Etherscan](https://sepolia.etherscan.io/address/0xAc3eC069435607c1e8b9f7FC4A59a79D21D16386) |
| TokenV2  | `0x62E0e2132f22E083c3258C6D932FE11c86654F8a` | [View on Etherscan](https://sepolia.etherscan.io/address/0x62E0e2132f22E083c3258C6D932FE11c86654F8a) |

## Usage

### Running Tests

To run all the tests in the project, execute the following command:

```shell
npx hardhat test
```

You can also selectively run the Solidity or `mocha` tests:

```shell
npx hardhat test solidity
npx hardhat test mocha
```

### Make a deployment to Sepolia

This project includes an example Ignition module to deploy the contract. You can deploy this module to a locally simulated chain or to Sepolia.

To run the deployment to a local chain:

```shell
npx hardhat ignition deploy ignition/modules/<ContractBuildModuleName>.ts
```

see the `<ContractBuildModuleName>` [here.](./ignition/modules/) for example:

```shell
npx npx hardhat ignition deploy ignition/modules/Counter.ts
```

To run the deployment to Sepolia, you need an account with funds to send the transaction. The provided Hardhat configuration includes a Configuration Variable called `SEPOLIA_PRIVATE_KEY`, which you can use to set the private key of the account you want to use.

You can set the `SEPOLIA_PRIVATE_KEY` variable using the `hardhat-keystore` plugin or by setting it as an environment variable.

To set the `SEPOLIA_PRIVATE_KEY` config variable using `hardhat-keystore`:

```shell
npx hardhat keystore set SEPOLIA_PRIVATE_KEY --force
```

After setting the variable, you can run the deployment with the Sepolia network:

```shell
npx hardhat ignition deploy --network sepolia ignition/modules/<ContractBuildModuleName>.ts
```

see the `<ContractBuildModuleName>` [here.](./ignition/modules/) for example:

```shell
npx hardhat ignition deploy --network sepolia ignition/modules/Counter.ts
```
