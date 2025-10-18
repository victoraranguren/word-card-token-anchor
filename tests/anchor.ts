import * as anchor from "@coral-xyz/anchor";
import BN from "bn.js";
import assert from "assert";
import * as web3 from "@solana/web3.js";
import type { HelloAnchor } from "../target/types/hello_anchor";

describe("Test", () => {
  // Configure the client to use the local cluster
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.HelloAnchor as anchor.Program<HelloAnchor>;

  it("initialize", async () => {
    const newWCT = {
      id: new BN(1),
      company: "Bankai",
      job_title: "Solana Dev",
    };

    const [newWCTPDA] = web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("wct"),
        program.provider.publicKey.toBuffer(),
        newWCT.id.toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    const txHash = await program.methods
      .createWct(newWCT.id, newWCT.company, newWCT.job_title)
      .accounts({
        newWordCardToken: newWCTPDA,
        signer: program.provider.publicKey,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc();

    console.log(`Use 'solana confirm -v ${txHash}' to see the logs`);

    // Confirm transaction
    await program.provider.connection.confirmTransaction(txHash);

    // Fetch the created account
    const newAccount = await program.account.wordCardToken.fetch(newWCTPDA);

    console.log("On-chain data is:", newAccount);

    // Check whether the data on-chain is equal to local 'data'
    assert(newWCT.id.eq(newAccount.id));
  });
});
