-- Add isGuest column to VoteRecord table
-- This allows distinguishing between guest votes (IP-based) and user votes (login-based)

ALTER TABLE VoteRecord ADD COLUMN IF NOT EXISTS isGuest TINYINT(1) DEFAULT 0 COMMENT 'Whether the vote was from a guest (1) or logged-in user (0)';

-- Create index for efficient querying of guest vs user votes
CREATE INDEX IF NOT EXISTS idx_vote_record_is_guest_vote_day ON VoteRecord(isGuest, voteDay);

-- Update existing records: set isGuest = 1 for records without userId
UPDATE VoteRecord SET isGuest = 1 WHERE userId IS NULL;

-- Set isGuest = 0 for records with userId (just to be explicit)
UPDATE VoteRecord SET isGuest = 0 WHERE userId IS NOT NULL;
