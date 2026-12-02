# IFS Consultants Ireland page: claims and copy review

Status key: **Removed** = taken out of the page. **Reworded** = now a claim that is either true in general or flagged. **Confirm** = kept, but IFS must confirm before publishing.

| Original copy | Status | Action needed |
|---|---|---|
| "98.4% Irish Visa Success" | Removed | Provide visa outcome data with the period and sample size, or do not use. |
| "Trusted by 5,000+ Indian students placed in Ireland" | Removed | Provide the verified count and how it is calculated. |
| "Guaranteed Visa & Stay" | Removed | No visa or stay can be guaranteed. Do not reinstate. |
| "Up to 100% tuition aid" / "€2,000 to 100% tuition" | Removed | Give the actual scholarship amounts and eligibility from the source. |
| "Priority offer letters in 14–21 days" | Removed | Provide evidence of decision times, or do not use. |
| "Limited 2026 quotas", "Closing soon", "Limited free counselling slots this week" | Removed | Urgency claims must be true. Use only real deadlines from the universities. |
| "September 2026" deadlines and "Sept 2026 Open" | Reworded | Dates were out of date at 2 Dec 2026. The page now refers to the September intake in general terms. |
| "IFS places students at Trinity, UCD, Galway, UCC, UL" | Reworded to "universities students apply to through IFS" | Confirm whether any of these are formal partners. If not, keep this wording. |
| "Earn an internationally accredited Irish degree in 12 months" | Reworded | Only true for some one-year master's courses. Confirm wording. |
| "24-month stay-back" / "Stamp 1G" | Reworded to "eligible graduates… length depends on course level" | Verify current INIS rules for each course level before stating any period. |
| "Stamp 2 visa support" | Kept as service description | Confirm current student visa category naming with INIS. |
| "Does IFS charge for counselling? No… completely free" | Kept, flagged | **Confirm** the fee policy for the initial session and for any later service. Placeholder left: [CONFIRM FEE POLICY]. |
| "Mumbai · Bengaluru · Delhi · Hyderabad" in footer | Flagged | **Confirm** office locations. Placeholder left: [CONFIRM OFFICE LOCATIONS]. |
| Testimonial avatars "Ananya Nair in Dublin", "Rohan Deshmukh in Dublin" | Removed | Use only photos and names of real students who have consented. The originals were hosted on a Google image service with no provenance. |
| Campus photos (Trinity, UCD, Galway, UCC) | Removed | Use only photos you have rights to, or link to the university's own imagery. |
| Form submit that only reset the form | Fixed in `enquiry-form-snippet.html` | The form now validates and posts JSON to `FORM_ENDPOINT`. Set that value to an IFS-controlled endpoint. |
| Consent wording | Added | Confirm the wording with IFS's privacy and legal contact, then publish a privacy notice at `/privacy`. |
| GOI-IES scholarships | Kept, general wording | Check current eligibility and amounts on the official scheme page before advertising specifics. |

## Before the live site goes out
1. Set `FORM_ENDPOINT` in `enquiry-form-snippet.html` and test with a real submission.
2. Publish the privacy notice the consent line links to.
3. Resolve every **Confirm** item and the two bracketed placeholders on the shared page.
4. Get written sign-off for any statistic before it returns.
