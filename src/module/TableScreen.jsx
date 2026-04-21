import React, { useMemo } from 'react';
import { Link } from 'react-router';
import { Container } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { DataTableCard2 as DataTable2, DateTime } from 'asab_webui_components';

const DATA_ENDPOINT = 'https://devtest.teskalabs.com/data';

/**
 * Render timestamp
 * 
 * @param {number} value - Timestamp value
 * @returns {React.ReactNode} - Rendered timestamp
 */
function renderTimestamp(value) {
	if (value == null || value === '') {
		return '-';
	}

	return <DateTime value={Number(value) * 1000} />;
}

/**
 * Table screen component
 * 
 * @param {Object} props - Component props
 * @param {Function} props.t - Translation function
 * @returns {React.ReactNode} - Table screen component
 */
export function TableScreen(props) {
	const { t } = useTranslation();
	const columns = useMemo(() => ([
		{
			title: t('Training|Username'),
			render: ({ row }) => (
				<span title={row.id}>
					<Link to={`/detail/${row.id}`}>{row.username}</Link>
				</span>
			),
		},
		{
			title: t('Training|Email'),
			render: ({ row }) => row.email ?? '-',
		},
		{
			title: t('Training|Created'),
			render: ({ row }) => renderTimestamp(row.created),
		},
		{
			title: t('Training|Last sign in'),
			render: ({ row }) => renderTimestamp(row.last_sign_in),
		},
		{
			title: t('Training|Address'),
			render: ({ row }) => row.address ?? '-',
		},
	]), [t]);

	const loadRows = async ({ params }) => {
		const query = new URLSearchParams();
		Object.entries(params || {}).forEach(([key, value]) => {
			if (value !== undefined && value !== null && value !== '') {
				query.set(key, value);
			}
		});

		const response = await fetch(`${DATA_ENDPOINT}?${query.toString()}`);
		if (!response.ok) {
			throw new Error(`Failed to load table data (${response.status})`);
		}

		const payload = await response.json();
		return {
			count: payload.count ?? 0,
			rows: payload.data ?? [],
		};
	};

	return (
		<Container className='h-100'>
			<DataTable2
				header={(
					<div className="w-100 text-center px-md px-xl">
						<span
							className="d-inline-flex align-items-center fw-semibold px-2 py-3"
						>
							<i className="bi bi-people-fill me-2" aria-hidden="true" />
							{t('Training|Users')}
						</span>
					</div>
				)}
				columns={columns}
				loader={loadRows}
			/>
		</Container>
	);
}
