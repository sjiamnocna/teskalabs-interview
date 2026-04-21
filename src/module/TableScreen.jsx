import React, { useMemo } from 'react';
import { Link } from 'react-router';
import { Container } from 'reactstrap';
import { useTranslation } from 'react-i18next';
import { DataTableCard2, DateTime } from 'asab_webui_components';

const DATA_ENDPOINT = 'https://devtest.teskalabs.com/data';

/**
 * Render timestamp
 * 
 * @param {number} value - Timestamp value
 * @param {Function} t - Translation function
 * @returns {React.ReactNode} - Rendered timestamp
 */
function renderTimestamp(value, t) {
	if (value == null || value === '') {
		return t('General|No data');
	}

	return <DateTime value={Number(value) * 1000} />;
}

/**
 * Table screen component
 * 
 * @returns {React.ReactNode} - Table screen component
 */
export function TableScreen() {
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
			render: ({ row }) => row.email ?? t('General|No data'),
		},
		{
			title: t('Training|Created'),
			render: ({ row }) => renderTimestamp(row.created, t),
		},
		{
			title: t('Training|Last sign in'),
			render: ({ row }) => renderTimestamp(row.last_sign_in, t),
		},
		{
			title: t('Training|Address'),
			render: ({ row }) => row.address ?? t('General|No data'),
		},
	]), [t]);

	/**
	 * Load table rows from API
	 * 
	 * @param {Object} input - Loader input
	 * @param {Object} input.params - DataTable query params
	 * @returns {Promise<{count: number, rows: Array}>} - Paginated table result
	 */
	const loadRows = async ({ params }) => {
		const query = new URLSearchParams();
		Object.entries(params || {}).forEach(([key, value]) => {
			if (value !== undefined && value !== null && value !== '') {
				query.set(key, value);
			}
		});

		const response = await fetch(`${DATA_ENDPOINT}?${query.toString()}`);
		if (!response.ok) {
			throw new Error(t('Training|Failed to load table data ({{status}})', { status: response.status }));
		}

		const payload = await response.json();
		return {
			count: payload.count ?? 0,
			rows: payload.data ?? [],
		};
	};

	return (
		<Container className='h-100'>
			<DataTableCard2
				header={(
					<div className="w-100 d-flex justify-content-center">
						<span className="d-inline-flex align-items-center fw-semibold">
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
