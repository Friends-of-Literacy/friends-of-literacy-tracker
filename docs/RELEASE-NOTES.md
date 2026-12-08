# What's new in the staff app

## December 2026

This update makes the app easier to correct, easier to read, and more accurate in Reports.
You don't need to install anything: open the app as usual. If it looks the same as before,
reload the page (on a phone or tablet, close the tab and open the app again).

**The app's address:** https://fol-staff-demo.vercel.app

### ✏️ Fix a family's details yourself

Typos happen at a busy front desk. Now you can fix them.

- On a family's page, every adult and child has **Edit** and **Remove** buttons.
- **Edit** fixes a misspelled name, a new phone number, a birth year and so on.
- **Remove** asks you to confirm first, so a stray tap won't delete anyone.
- A few safety rules keep records and reports correct:
  - A family always keeps at least one adult.
  - A child who has already received books can't be removed, because past reports count their
    books. You can still **Edit** that child to fix their details.
  - A child added by mistake who hasn't received any books can be removed.

### 🔑 Change your own password

Tap **My password** at the top of any page. Type your current password, then the new one. You
can also sign out on your other devices at the same time. If you've forgotten your password, ask
an admin to reset it (**Admin → Staff accounts → Reset password**).

### 📅 Reports now follow Knoxville time

Before, a family who visited at 8 PM could be counted on the next day. A visit late on the 31st
could land in the next month. Reports now count every day and month in Knoxville time (Eastern).
The Reports page and the Excel download now give the same numbers.

You may notice some past days or months change slightly. That's the correction: those visits are
now on the day they actually happened.

### 💬 Clearer messages

- When something on a form needs fixing, the app says so in plain words, for example
  "Adult 2, email is required." Before, it used technical wording.
- If something goes wrong on our side, the message says to try again and to tell the admin. It no
  longer shows error codes.
- Labels read like normal words: library cards show **In use / Lost / Replaced**, and locations
  show **Library branch / School / Event / pop-up**.

### 📱 Easier to use on phones

Wide tables, like a family's library cards and a book's stock by location, now scroll sideways on
a phone. Before, they made the whole page wider.

### 📘 A guide for staff and admins

There's a new plain-language guide that covers adding and removing staff, password resets, what to
do when something goes wrong, and fixing a family's record. Ask your admin for a copy, or see
`docs/HANDOFF.md` in the app's code.

### Your office is set up as a location

Your Holston Drive office is already in the app, so staff can record book giveaways there. An
admin can add your other sites (library branches, schools, events/pop-ups) in the
**📍 Locations** section of the **Admin** tab.

### Questions or something not working?

Write down what you were doing and the time it happened, and tell your admin. Families can still
be served on paper and entered later.
