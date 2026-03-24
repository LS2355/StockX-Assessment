import React, { useEffect, useMemo, useState } from 'react'
import { Activity, BarChart3, Clock3, DollarSign, Layers } from 'lucide-react'
import { formatCurrency, formatNumber } from '@/utils/formatters'
import { api } from '@/services/api'

interface MarketSnapshotData {
	totalVolume?: number
	totalTrades?: number
	activeTokens?: number
	averagePrice?: number
	lastUpdated?: string
}

const MarketSnapshot: React.FC = () => {
	const [snapshotData, setSnapshotData] = useState<MarketSnapshotData | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		const fetchSnapshotData = async () => {
			setLoading(true)
			setError(null)

			try {
				const response = await api.get('market/data')
				setSnapshotData(response.data.marketData ?? null)
			} catch (err) {
				const message = err instanceof Error ? err.message : 'Unable to load market snapshot.'
				setError(message)
				setSnapshotData(null)
			} finally {
				setLoading(true)
			}
		}

		fetchSnapshotData()
	}, [])

	const metrics = useMemo(
		() => [
			{
				label: 'Total Volume',
				value: formatCurrency(Number(snapshotData?.totalVolume)),
				icon: DollarSign,
			},
			{
				label: 'Total Trades',
				value: formatNumber(snapshotData?.totalTrades ?? 0),
				icon: BarChart3,
			},
			{
				label: 'Active Tokens',
				value: formatNumber(snapshotData?.activeTokens ?? 0),
				icon: Layers,
			},
			{
				label: 'Average Price',
				value: formatCurrency(snapshotData?.averagePrice ?? 0),
				icon: Activity,
			},
		],
		[snapshotData],
	)

	const hasNoData = !snapshotData || (Object.values(snapshotData).length === 0 && snapshotData.constructor === Object)

	return (
		<div className='card'>
			<div className='flex items-center justify-between mb-6'>
				<div>
					<h2 className='mb-1 text-2xl font-bold text-gray-900 dark:text-white'>Market Snapshot</h2>
					<p className='text-gray-600 dark:text-gray-400'>Live market-wide stats</p>
				</div>
				<Clock3 className='w-8 h-8 text-primary-600 dark:text-primary-400' />
			</div>

			{loading ? (
				<p className='text-sm text-gray-600 dark:text-gray-400'>Loading market snapshot...</p>
			) : error ? (
				<p className='text-sm text-danger-600 dark:text-danger-400'>{error}</p>
			) : hasNoData ? (
				<p className='text-sm text-gray-600 dark:text-gray-400'>No market snapshot data is available right now.</p>
			) : (
				<>
					<div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
						{metrics.map((metric) => {
							const Icon = metric.icon
							return (
								<div
									key={metric.label}
									className='p-4 border border-gray-100 rounded-lg bg-gray-50 dark:bg-gray-800 dark:border-gray-700'>
									<div className='flex items-center justify-between mb-2'>
										<p className='text-xs font-medium text-gray-600 uppercase dark:text-gray-400'>{metric.label}</p>
										<Icon className='w-4 h-4 text-primary-500 dark:text-primary-400' />
									</div>
									<p className='text-xl font-bold text-gray-900 dark:text-white'>{metric.value}</p>
								</div>
							)
						})}
					</div>
					<div className='mt-4 text-xs text-gray-500 dark:text-gray-400'>
						Last Updated: {snapshotData?.lastUpdated ? new Date(snapshotData?.lastUpdated).toLocaleString() : 'N/A'}
					</div>
				</>
			)}
		</div>
	)
}

export default MarketSnapshot
