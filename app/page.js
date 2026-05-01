"use client";

import { useState } from "react";

const CONTRACT = "0xeA0C72FF20f6E6a2595D4A7C1a27BAc2DBE615Ad";
const TOKEN    = "0xbfB56844F23292f3D924E451AabB45073F5D8489";

export default function MinimalStaking() {
  const [account, setAccount] = useState("");
  const [amount, setAmount]   = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus]   = useState("");

  const short = (a) => a && `${a.slice(0,6)}...${a.slice(-4)}`;

  // ── Connect ──
  const connect = async () => {
    if (!window.ethereum) return alert("Install MetaMask");
    const acc = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAccount(acc[0]);
  };

  // ── Stake ──
  const stake = async () => {
    if (!account || !amount) return;

    try {
      setLoading(true);
      setStatus("pending");

      const { ethers } = await import("ethers");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer   = await provider.getSigner();

      const token = new ethers.Contract(
        TOKEN,
        ["function approve(address,uint256)"],
        signer
      );

      const contract = new ethers.Contract(
        CONTRACT,
        ["function stake(uint256)"],
        signer
      );

      const value = ethers.parseUnits(amount, 18);

      await (await token.approve(CONTRACT, value)).wait();
      await (await contract.stake(value)).wait();

      setStatus("done");
      setAmount("");
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  // ── Unstake ──
  const unstake = async () => {
    if (!account) return;

    try {
      setLoading(true);
      setStatus("pending");

      const { ethers } = await import("ethers");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer   = await provider.getSigner();

      const contract = new ethers.Contract(
        CONTRACT,
        ["function unstake()"],
        signer
      );

      await (await contract.unstake()).wait();

      setStatus("done");
    } catch {
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  // ── UI ──
  return (
    <div style={ui.wrap}>
      <div style={ui.box}>

        {/* Header */}
        <div style={ui.header}>
          <span>staking</span>
          <button onClick={connect} style={ui.link}>
            {account ? short(account) : "connect"}
          </button>
        </div>

        {/* Input */}
        <input
          placeholder="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={ui.input}
        />

        {/* Actions */}
        <div style={ui.actions}>
          <button onClick={stake} disabled={loading} style={ui.btn}>
            stake
          </button>
          <button onClick={unstake} disabled={loading} style={ui.btn}>
            unstake
          </button>
        </div>

        {/* Status */}
        <div style={ui.status}>
          {status === "pending" && "processing..."}
          {status === "done"    && "success"}
          {status === "error"   && "error"}
        </div>

      </div>
    </div>
  );
}

// ── Styles ──
const ui = {
  wrap: {
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#ffffff",
    color: "#000",
    fontFamily: "system-ui",
  },

  box: {
    width: 280,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 14,
    opacity: 0.6,
  },

  link: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 14,
  },

  input: {
    padding: 10,
    border: "1px solid #ddd",
    fontSize: 14,
  },

  actions: {
    display: "flex",
    gap: 8,
  },

  btn: {
    flex: 1,
    padding: 10,
    border: "1px solid #000",
    background: "none",
    cursor: "pointer",
    fontSize: 13,
  },

  status: {
    fontSize: 12,
    opacity: 0.5,
    textAlign: "center",
  },
};