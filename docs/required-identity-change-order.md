# Required identity change order

An identity change follows one order across every brand. The person requesting it describes the change once. The release owner prepares a private before-and-after preview, names the affected website and attached products or apps, and asks the identity owner for one decision on that version and scope.

1. **Approve the change.** Record the owner, date, exact version or file digest, intended use, and affected targets. A redesign or scope change returns to review. Rejected and superseded work stays private.
2. **Record it in the canonical GitHub folio.** Commit the approved change, its version and a readable description of what changed. Verify the files on the canonical release branch and retain the commit SHA. A draft, open pull request or local commit does not complete this step.
3. **Update the public `/brand` page.** From the verified development environment, deploy the guide and approved downloads for that Git revision. Verify the signed-out public URL, the version and the asset hashes. Keep the page out of public navigation and listings.
4. **Apply it to the website.** Release the same approved change to the affected website templates, components and media. Verify the public result at representative URLs and record the deployed revision and rollback point.
5. **Apply it to every attached product or app.** Each consuming product or app adopts the approved version through its own release process. Record the build or release, the affected surface and independent verification. A no-change decision needs evidence that the target does not use the changed asset. An empty list needs confirmed coverage. Unknown attachments keep the change open.

The release owner proceeds after each verified step without asking for the same approval again. A failed check stops that change at the affected step; report the error and retry from the last verified receipt. Preserve previous releases and live-origin data. Mark the change complete only when the GitHub revision, public guide, website and every applicable product have matching receipts. Private originals, credentials, customer records and unapproved material stay outside public packages.
