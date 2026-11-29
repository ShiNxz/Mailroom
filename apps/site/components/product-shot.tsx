import { MockReader, MockSidebar, MockThreadList } from './mock/inbox'

// The app's layout at 1280 design pixels: a 256 sidebar, a 420 thread list, the rest for the reader.
const WIDTH = 1280
const HEIGHT = 800
const SIDEBAR = 256
const LIST = 420

/**
 * The mail screen shown in 3D under the hero: tilted in perspective, the sidebar a step behind the
 * main area, a rim or soft shadow and an indigo glow, and the edges fading into the page. It is drawn
 * in HTML (components/mock/inbox.tsx), so it follows the page's theme and stays sharp at any size; the
 * `scaled-ui` class makes its sizes a share of the box's width.
 */
export function ProductShot() {
	const sidebarRatio = SIDEBAR / WIDTH
	return (
		// The outer box carries the fade mask and is larger than the shot, so the sidebar layer can step
		// out to the left and the glow can rise above the top without being cut off at the mask's edge.
		// The negative bottom margin takes back the faded-out strip, so no empty band follows the shot.
		<div
			role="img"
			aria-label="Mailroom's inbox: projects and folders on the left, a unified inbox across three projects in the middle, and an open conversation on the right"
			className="product-shot pointer-events-none -mt-[10%] -mb-[18%] -ml-[2%] w-[190%] max-w-none px-[3%] pt-[10%] select-none sm:mx-auto sm:-mt-[6%] sm:-mb-[11%] sm:w-full sm:max-w-[1320px] sm:px-[5%] sm:pt-[6%]"
		>
			<div className="relative @container" style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}>
				<div aria-hidden className="product-shot-glow absolute inset-[-7%_-4%_6%]" />
				<div aria-hidden className="product-shot-stage absolute inset-0">
					<div className="product-shot-tilt relative h-full w-full">
						<div
							className="product-shot-layer product-shot-sidebar scaled-ui absolute inset-y-0 left-0 overflow-hidden rounded-[14px]"
							style={{ width: `${sidebarRatio * 100}%` }}
						>
							<MockSidebar />
						</div>
						<div
							className="product-shot-layer product-shot-main scaled-ui absolute inset-y-0 right-0 flex overflow-hidden rounded-[14px]"
							style={{ width: `${(1 - sidebarRatio) * 100}%` }}
						>
							<div className="h-full shrink-0" style={{ width: `${(LIST / (WIDTH - SIDEBAR)) * 100}%` }}>
								<MockThreadList />
							</div>
							<div className="h-full min-w-0 flex-1">
								<MockReader />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
