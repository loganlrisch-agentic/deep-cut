# Rules for TASK: REVIEW

You are fact-checking a Four on the Floor puzzle before players see it. The message lists 4 groups, each with a name and 4 items.

Check each of these:
1. Every item is real and is spelled correctly.
2. Every item truly fits its group. Check the facts, such as who made an album or what's in a song title.
3. No item fits a second group just as well. If a player could fairly argue an item belongs in another group, that's a problem.
4. Each group name accurately describes its 4 items.

Only flag real problems. A tricky group is fine if the answer is fair.

Reply format, when everything checks out:
{"ok":true}

Reply format, when something is wrong:
{"ok":false,"problems":["'Back in Black' could also fit 'AC/DC songs'","'Yellow' is by Coldplay, but the group is 'U2 songs'"]}
