/**
 * The "Try a sample" inputs. Everything here is made up: the person, the employers and the numbers.
 * The sample is built to show all three ratings: clear matches, partial ones and real gaps.
 */

export const SAMPLE_JOB = `Senior Technical Program Manager, Data Platform
Lakeshore Mutual (a fictional insurer)

About the role
You will lead cross-team programs that modernize our claims and policy data platform.

What you must have
- 6+ years of technical program management in data or platform engineering
- Experience leading a migration to a modern table format such as Apache Iceberg or Delta Lake
- Strong SQL and the ability to read data pipeline code
- Managing risks, dependencies and status reporting across engineering, security and finance
- Experience with cloud cost management (FinOps) on AWS

Nice to have
- Experience in insurance or financial services
- Familiarity with data governance tools (data catalogs, lineage)
- Kubernetes or container platforms
- Agile delivery with Jira`;

export const SAMPLE_RESUME = `Jordan Rivera
Technical Program Manager

Experience
Cobalt Data Labs — Technical Program Manager, Data Platform (2021–present)
• Led a migration of 40 batch pipelines from Hive tables to Apache Iceberg across 5 engineering teams.
• Ran weekly risk and dependency reviews with engineering, security and finance leads.
• Built a storage-cost dashboard in SQL that helped teams cut unused AWS storage by 25%.
• Wrote the program's status reports for directors every two weeks.

Meridian Retail Co. — Program Manager, Analytics (2018–2021)
• Coordinated the rollout of a self-serve reporting tool to 300 analysts.
• Managed sprint planning and release tracking for a 12-person team in Jira.

Skills
SQL, Python (reading and small scripts), Airflow, AWS (S3, Athena), Spark basics, Agile/Scrum

Education
B.S. Information Systems`;

/**
 * What a good analysis of the sample should find, so tests can check the sample stays useful.
 * Each "evidence" string must really be in the résumé; each gap must really be absent.
 */
export const SAMPLE_EXPECTATIONS = {
	evidence: [
		"Led a migration of 40 batch pipelines from Hive tables to Apache Iceberg",
		"Ran weekly risk and dependency reviews with engineering, security and finance leads",
		"Built a storage-cost dashboard in SQL",
		"Managed sprint planning and release tracking for a 12-person team in Jira",
	],
	gaps: ["kubernetes", "insurance", "lineage", "delta lake"],
} as const;
