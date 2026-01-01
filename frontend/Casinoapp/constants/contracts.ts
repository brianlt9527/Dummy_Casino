// Contract ABIs and addresses
// Update these addresses after deploying your contracts

export const MYCHIPS_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function transferFrom(address from, address to, uint256 amount) returns (bool)",
  "function mint(address to, uint256 amount)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
  "event Approval(address indexed owner, address indexed spender, uint256 value)",
] as const;

export const GAMBLING_ABI = [
  "function PlaceBet(uint256 amount, uint8 choice)",
  "function houseBalance() view returns (uint256)",
  "function token() view returns (address)",
  "event GamePlayed(address indexed player, uint256 amount, uint8 choice, bool won, uint256 result)",
] as const;

// Update these addresses after deploying to your network
export const CONTRACT_ADDRESSES = {
  // BSC Testnet example - replace with your deployed addresses
  BSC_TESTNET: {
    MYCHIPS: "0xd233A47396bF7D6B5d9B31f51F21382a4414513f",
    GAMBLING: "0x718FC8E21B0E2d6A98fD39c060A7BA2034f5A04D",
  },
  // Add other networks as needed
  SEPOLIA: {
    MYCHIPS: "0x0000000000000000000000000000000000000000",
    GAMBLING: "0x0000000000000000000000000000000000000000",
  },
};

// Network configuration
export const NETWORKS = {
  BSC_TESTNET: {
    chainId: 97,
    name: "BSC Testnet",
    rpcUrl: "https://rpc.ankr.com/bsc_testnet_chapel",
    blockExplorer: "https://testnet.bscscan.com",
  },
  SEPOLIA: {
    chainId: 11155111,
    name: "Sepolia",
    rpcUrl: "https://rpc.sepolia.org",
    blockExplorer: "https://sepolia.etherscan.io",
  },
};

// Choice enum values
export const CHOICE = {
  SMALL: 0,
  BIG: 1,
} as const;

