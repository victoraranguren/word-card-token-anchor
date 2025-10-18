use anchor_lang::prelude::*;

// This is your program's public key and it will update
// automatically when you build the project.
declare_id!("");

#[program]
mod hello_anchor {
    use super::*;

    pub fn create_wct(
        ctx: Context<InitializeWCT>,
        id: u64,
        company: String,
        job_title: String,
    ) -> Result<()> {
        let clock = Clock::get()?;

        ctx.accounts.new_word_card_token.set_inner(WordCardToken {
            bump: ctx.bumps.new_word_card_token,
            id,
            owner: ctx.accounts.signer.key(),
            creation_timestamp: clock.unix_timestamp,
            company,
            job_title,
        });

        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(id: u64)]
pub struct InitializeWCT<'info> {
    #[account(
        init, 
        payer = signer, 
        space = 8 + WordCardToken::INIT_SPACE, 
        seeds = [
            b"wct", 
            signer.key().as_ref(),
            &id.to_le_bytes()
        ], 
        bump)]
    pub new_word_card_token: Account<'info, WordCardToken>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct WordCardToken {
    bump: u8,
    id: u64,
    owner: Pubkey,
    creation_timestamp: i64,
    #[max_len(20)]
    company: String,
    #[max_len(20)]
    job_title: String,
}
