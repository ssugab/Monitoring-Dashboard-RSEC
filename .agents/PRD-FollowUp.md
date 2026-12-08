\# PRD ADDENDUM — IT OPERATIONS MONITORING DASHBOARD

\## Version 1.1 — Additional Requirements \& Workflow Decisions



This document supplements PRD Version 1.0.



The following decisions are confirmed and must be included in the prototype design and data model.



\## 1. MONITORING FREQUENCY



Monitoring activities can happen daily or based on specific assignments.



The system must support four monitoring session types:



1\. Routine Monitoring.

2\. Assigned Monitoring.

3\. Follow-up Inspection.

4\. Preventive Maintenance.



A monitoring session can contain multiple device inspection records.



Important rules:



\- Do not assume every device must be inspected every day.

\- Users only record devices that were actually inspected.

\- Assigned monitoring may include an assigned date, assigned person, and assignment note.

\- Follow-up Inspection should optionally reference an existing Finding.

\- Preventive Maintenance should reference an existing Maintenance Schedule.



\## 2. DEVICE IDENTIFICATION



The initial application will identify devices using:



\- Device name/label.

\- Device category.

\- Building.

\- Floor.

\- Room.



An official asset code is optional and is not required for the initial prototype.



Implement a lightweight Device Reference module.



It must allow users to:



\- Select an existing device reference.

\- Add a new device reference when necessary.

\- View the device's previous inspection history.

\- View findings associated with that device.



This is NOT a complete asset inventory system.



Do not add:

\- Purchase price.

\- Vendor or supplier management.

\- Asset depreciation.

\- Procurement.

\- Ownership and financial asset tracking.

\- Full hardware lifecycle management.



Historical inspection records must preserve the device name, category, and location as they were recorded at the time of inspection. Changes to a current device reference must not rewrite historical records.



\## 3. MONITORING SESSION REQUIREMENTS



A monitoring session must support multiple inspection records.



Required session information:



\- Session ID.

\- Session type.

\- Inspection date.

\- Start time.

\- End time (optional).

\- Inspector.

\- Location.

\- Assignment reference (optional).

\- Maintenance schedule reference (optional).

\- Notes.

\- Session status.



Each session can contain multiple inspected devices.



For each device, users can:



\- Select an existing device reference or add a new one.

\- Select an inspection checklist.

\- Record checklist results.

\- Select the overall inspection result.

\- Add notes.

\- Create a Finding when a problem is identified.



The UI must support quick entry of multiple devices in one session.



Do not require a separate session for every device.



\## 4. FINDING STATUS HISTORY



A Finding must retain its complete status transition history.



Do not only store the latest status.



Every status change must create a new history entry.



Required history fields:



\- History ID.

\- Finding ID.

\- Previous status.

\- New status.

\- Changed by.

\- Changed at.

\- Change note.



Example workflow:



Needs Follow-up → Reported → In Progress → Resolved → Verified.



Additional status:

\- Waiting / Escalated.



Allow a Finding to be reopened if an issue recurs or verification fails. A reopened finding must retain all previous history.



Business rules:



\- Resolved status requires a resolution note.

\- Verified status requires verification information and timestamp.

\- Every status transition must be recorded.

\- Existing history must not be silently deleted or overwritten.

\- Users with the appropriate permission may update follow-up status.



Display a chronological activity timeline on the Finding Detail page.



The Finding Detail page should show:



\- Initial inspection information.

\- Problem description.

\- Current follow-up status.

\- Person responsible for the latest action.

\- Resolution notes.

\- Complete status history.



\## 5. PREVENTIVE MAINTENANCE REQUIREMENTS



Preventive Maintenance is included in the MVP.



Users with the appropriate permission can create maintenance schedules.



Required schedule fields:



\- Schedule ID.

\- Maintenance title.

\- Device reference or device category.

\- Location.

\- Maintenance checklist.

\- Assigned technician.

\- Frequency.

\- Next due date.

\- Notes.

\- Schedule status.



Supported frequency options:



\- One-time.

\- Weekly.

\- Monthly.

\- Custom interval (optional).



Schedule statuses:



\- Scheduled.

\- Due.

\- Overdue.

\- Completed.

\- Cancelled.



Maintenance execution workflow:



1\. Create maintenance schedule.

2\. Display upcoming schedule.

3\. Technician executes the scheduled maintenance.

4\. Technician creates a Monitoring Session with type Preventive Maintenance.

5\. Technician records device inspection results.

6\. If an issue is found, create a Finding.

7\. Mark the maintenance occurrence as Completed.

8\. Retain the maintenance and inspection history.



The maintenance execution should reuse the Monitoring Session and Inspection Record structure. Do not create duplicate inspection forms.



For recurring schedules, retain the next due date and previous execution history.



Overdue status should be calculated using the due date and completion state.



For the prototype, simulated recurring schedules are sufficient. Do not introduce external scheduling services or automatic notifications.



\## 6. DASHBOARD METRICS



The Overview Dashboard should display:



\- Total monitoring sessions.

\- Total inspected device records.

\- Normal inspection count.

\- Needs Attention inspection count.

\- Problem Found inspection count.

\- Findings requiring follow-up.

\- Resolved findings.

\- Verified findings.

\- Upcoming preventive maintenance.

\- Overdue preventive maintenance.



Charts:



\- Inspection results by period.

\- Findings by category.

\- Findings by location.

\- Devices with repeated findings.

\- Monthly findings trend.

\- Preventive maintenance completion summary.



All statistics must be generated from the supplied records.



Do not display device uptime, real-time online status, or monitoring coverage percentages unless a valid and reliable denominator/source is available.



Recurring issue analysis must use a consistent Device Reference rather than relying solely on manually typed names.



\## 7. REPORTING REQUIREMENTS



Reports should support:



\- Daily.

\- Weekly.

\- Monthly.

\- Custom date range.



Reports must include:



\- Number of monitoring sessions.

\- Number of inspected devices.

\- Inspection result distribution.

\- Findings by category.

\- Findings by location.

\- Repeated device findings.

\- Pending follow-ups.

\- Resolved and verified findings.

\- Preventive maintenance completion.

\- Overdue maintenance.



The report must distinguish:



\- Inspection results.

\- Finding follow-up statuses.

\- Maintenance execution statuses.



Do not combine these into a single generic status.



\## 8. UPDATED DATA MODEL



Add or refine the following entities:



\### Device References

\- id

\- device\_label

\- device\_category\_id

\- building

\- floor

\- room

\- optional\_asset\_code

\- is\_active



\### Monitoring Sessions

\- id

\- session\_type

\- session\_date

\- inspector\_id

\- location\_id

\- assignment\_reference (optional)

\- maintenance\_schedule\_id (optional)

\- notes

\- status

\- created\_at



\### Inspection Records

\- id

\- session\_id

\- device\_reference\_id (optional)

\- device\_label\_snapshot

\- device\_category\_snapshot

\- location\_snapshot

\- inspection\_result

\- notes

\- inspected\_at

\- inspected\_by



\### Findings

\- id

\- inspection\_record\_id

\- issue\_title

\- issue\_description

\- issue\_category

\- impact\_level

\- current\_follow\_up\_status

\- resolution\_notes

\- resolved\_at

\- verified\_at



\### Finding Status History

\- id

\- finding\_id

\- previous\_status

\- new\_status

\- changed\_by

\- changed\_at

\- change\_note



\### Maintenance Schedules

\- id

\- title

\- device\_reference\_id (optional)

\- device\_category\_id (optional)

\- location\_id

\- frequency

\- next\_due\_date

\- assigned\_to

\- checklist\_template\_id

\- status

\- notes



\### Maintenance Records

\- id

\- maintenance\_schedule\_id

\- monitoring\_session\_id

\- execution\_date

\- executed\_by

\- result

\- notes

\- completed\_at



The development agent may refine the schema but must preserve these functional relationships.



\## 9. UPDATED UI REQUIREMENTS



Add or update these pages:



1\. Monitoring Session List.

2\. Create Monitoring Session.

3\. Monitoring Session Detail.

4\. Device Reference List.

5\. Device Inspection History.

6\. Finding Detail with Status Timeline.

7\. Preventive Maintenance Calendar or List.

8\. Create Maintenance Schedule.

9\. Maintenance Execution Detail.

10\. Monthly Operational Report.



Important UX details:



\- Session type must be visible.

\- Multiple devices must be entered in a single monitoring session.

\- Allow selection of existing devices.

\- Allow adding a new device reference without leaving the monitoring workflow.

\- Display separate labels for inspection results and follow-up status.

\- Display full status history on Finding Detail.

\- Make upcoming and overdue maintenance easy to find.

\- Avoid unnecessary repeated data entry.



\## 10. UPDATED ACCEPTANCE CRITERIA



The prototype must demonstrate the following scenarios:



\### Scenario A — Daily Routine Monitoring

\- Create a Routine Monitoring Session.

\- Select a building and location.

\- Add multiple devices.

\- Record normal and problem inspection results.

\- Save the session.

\- View the session in monitoring history.



\### Scenario B — Assigned Monitoring

\- Create an Assigned Monitoring Session.

\- Record assignment information.

\- Perform assigned inspections.

\- Save the inspection results.



\### Scenario C — Problem Follow-up

\- Create a Finding from a problem inspection.

\- Change its status multiple times.

\- Record the user and time for every status transition.

\- View the chronological status timeline.

\- Mark the Finding as Resolved and then Verified.



\### Scenario D — Preventive Maintenance

\- Create a maintenance schedule.

\- Display it in upcoming maintenance.

\- Execute the schedule through a Monitoring Session.

\- Save inspection results.

\- Update maintenance execution status.

\- View the completed maintenance history.



\### Scenario E — Operational Analytics

\- Display accurate statistics based on dummy records.

\- Filter by date, location, device category, and result.

\- Show recurring device findings.

\- Display monthly monitoring and maintenance summaries.



\## 11. FINAL IMPLEMENTATION INSTRUCTIONS



Before building, update the sitemap, data model, and workflow according to this addendum.



Do not create an overly complex system.



Prioritize fast inspection entry, consistent device identification, complete follow-up history, and useful monthly reports.



The application remains independent from Helpdesk Ticketing and Knowledge Base.



No integration, external network monitoring, patient data, or production deployment is included in this phase.



The target deliverable remains an interactive prototype for review by the IT mentor.

