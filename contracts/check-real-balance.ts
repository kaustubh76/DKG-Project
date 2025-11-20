import { ethers } from "hardhat";

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)"
];

async function main() {
  const provider = new ethers.JsonRpcProvider("https://lofar-testnet.origin-trail.network");
  
  const walletAddress = "0xFc46DA4cbAbDca9f903863De571E03A39D9079aD";
  const tracAddress = "0x6943e7D39F3799d0b8fa9D6aD6B63861a15a8d26";
  
  const tracToken = new ethers.Contract(tracAddress, ERC20_ABI, provider);
  
  const balance = await tracToken.balanceOf(walletAddress);
  const decimals = await tracToken.decimals();
  
  console.log("Real TRAC Balance:", ethers.formatUnits(balance, decimals));
}

main();
