const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Deploying AcademicCredential contract...");

  const AcademicCredential = await hre.ethers.getContractFactory(
    "AcademicCredential"
  );

  const academicCredential = await AcademicCredential.deploy();
  await academicCredential.waitForDeployment();

  const contractAddress = await academicCredential.getAddress();
  console.log("AcademicCredential deployed to:", contractAddress);

  const deploymentInfo = {
    contractAddress: contractAddress,
    contractName: "AcademicCredential",
    chainId: 31337,
    deployedAt: new Date().toISOString(),
  };

  const deploymentPath = path.join(
    __dirname,
    "../../server/data/deployment.json"
  );
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("Deployment info saved to:", deploymentPath);

  console.log("\nDeployment successful.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
