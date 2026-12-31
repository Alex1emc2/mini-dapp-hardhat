// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title TokenV2 — minimal ERC-20
/// @notice Spesifikasi ada di test/TokenV2.ts. Referensi aturan: https://eips.ethereum.org/EIPS/eip-20
contract TokenV2 {
    // ---------------- Events (EIP-20) ----------------
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    // ---------------- Metadata (EIP-20 opsional, tapi standar) ----------------
    string public constant name = "TokenV2";
    string public constant symbol = "TKN";
    uint8 public constant decimals = 18;

    // ---------------- State ----------------
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    /// @param initialSupply jumlah token awal (unit terkecil), semuanya masuk ke msg.sender
    constructor(uint256 initialSupply) {
        totalSupply = initialSupply;
        balanceOf[msg.sender] = initialSupply;

        emit Transfer(address(0), msg.sender, initialSupply);
    }

    /// @notice pindah token dari msg.sender ke `to`.
    ///         Revert: "Zero address" kalau to == 0; "Insufficient balance" kalau saldo kurang.
    function transfer(address to, uint256 amount) external returns (bool) {
        require(to != address(0), "Zero address");
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;

        emit Transfer(msg.sender, to, amount);
        return true;
    }

    /// @notice kasih izin `spender` pakai token msg.sender sebanyak `amount`.
    ///         TIDAK butuh saldo. Revert: "Zero address" kalau spender == 0.
    ///         Nilai baru MENIMPA allowance lama.
    function approve(address spender, uint256 amount) external returns (bool) {
        require(spender != address(0), "Zero address");
        allowance[msg.sender][spender] = amount;

        emit Approval(msg.sender, spender, amount);
        return true;
    }

    /// @notice pindah token dari `from` (yang sudah approve msg.sender) ke `to`.
    ///         Revert: "Zero address" kalau to == 0; "Insufficient allowance"; "Insufficient balance".
    ///         Kurangi allowance (kecuali allowance == type(uint256).max), emit Approval + Transfer.
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        require(to != address(0), "Zero address");
        require(allowance[from][msg.sender] >= amount, "Insufficient allowance");
        require(balanceOf[from] >= amount, "Insufficient balance");

        if (allowance[from][msg.sender] != type(uint256).max) {
            allowance[from][msg.sender] -= amount;
        }
        balanceOf[from] -= amount;
        balanceOf[to] += amount;

        emit Transfer(from, to, amount);
        emit Approval(from, msg.sender, allowance[from][msg.sender]);
        return true;
    }
}
