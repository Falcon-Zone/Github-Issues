
        let allIssues = [];

        // 1. Authentication
        function handleLogin() {
            const user = document.getElementById('username').value;
            const pass = document.getElementById('password').value;

            if (user === 'admin' && pass === 'admin123') {
                document.getElementById('login-page').classList.add('hidden');
                document.getElementById('main-page').classList.remove('hidden');
                fetchIssues();
            } else {
                alert('Invalid Credentials!');
            }
        }

        // 2. Fetch Data
        async function fetchIssues() {
            toggleLoader(true);
            try {
                const res = await fetch('https://phi-lab-server.vercel.app/api/v1/lab/issues');
                const responseData = await res.json();

                // Logical Fix: Check if responseData is the array, 
                // or if the array is inside a property like responseData.data
                allIssues = Array.isArray(responseData) ? responseData : (responseData.data || []);


                updateCounts();
                renderCards(allIssues);
            } catch (err) {
                console.error("Failed to fetch", err);
            } finally {
                toggleLoader(false);
            }
        }

        // 3. Render Logic
        function renderCards(data) {
            const grid = document.getElementById('issues-grid');

            if (!data || data.length === 0) {
                grid.innerHTML = '<p class="col-span-full text-center py-10">No data found!</p>';
                return;
            }

            grid.innerHTML = data.map(issue => {
                // বর্ডার কালার সেট করা
                const borderClass = issue.status === 'open' ? 'card-open' : 'card-closed';

                return `
            <div class="card bg-base-100 shadow-md cursor-pointer ${borderClass}" 
                 onclick="showDetails('${issue.id || issue._id}')">
                <div class="card-body p-5">
                    <div class="flex justify-between mb-2">
                        <div> <span class="badge badge-outline text-[14px]">${issue.label || 'N/A'}</span> </div>
                        <div class="badge badge-outline p-3"> <span class="text-[22px] uppercase">${issue.priority || 'N/A'}</span> </div>   
                    </div>
                    <h2 class="card-title text-md mb-1">${issue.title || 'Untitled Issue'}</h2>
                    <p class="text-xs text-gray-500 line-clamp-2 mb-4">${issue.description || 'No description available.'}</p>
                    
                    <div class="border-t pt-3 mt-auto text-[18px] space-y-1">
                        <p> #${issue.author || 'Anonymous'}</p>
                        <span class="text-[18px] text-gray-400">
                            ${issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 'No Date'}
                        </span>
                    </div>
                </div>
            </div>
        `;
            }).join('');
        }

        // 4. Filtering & Tabs
        function filterIssues(status, btn) {
            // Update Active UI
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('tab-active'));
            btn.classList.add('tab-active');

            if (status === 'all') {
                renderCards(allIssues);
            } else {
                const filtered = allIssues.filter(i => i.status === status);
                renderCards(filtered);
            }
        }

        // 5. Search Functionality
        async function handleSearch() {
            const query = document.getElementById('search-input').value;
            if (!query) return fetchIssues(); // খালি থাকলে সব ইস্যু লোড হবে

            toggleLoader(true);
            try {
                const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${query}`);
                const results = await res.json();

                // চেক করুন রেজাল্ট কি সরাসরি Array নাকি Object-এর ভেতরে 'data' প্রপার্টিতে আছে
                const searchData = Array.isArray(results) ? results : (results.data || []);

                renderCards(searchData);
            } catch (err) {
                console.error("Search failed", err);
                renderCards([]); // এরর হলে খালি গ্রিড দেখাবে
            } finally {
                toggleLoader(false);
            }
        }

        // 6. Modal Details
        async function showDetails(id) {
            const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
            const issue = await res.json();

            document.getElementById('modal-title').innerText = issue.title;
            document.getElementById('modal-body').innerHTML = `
                <p><strong>Description:</strong> ${issue.description}</p>
                <div class="divider"></div>
                <div class="grid grid-cols-2 gap-4">
                    <p><strong>Status:</strong> ${issue.status}</p>
                    <p><strong>Author:</strong> ${issue.author}</p>
                    <p><strong>Label:</strong> ${issue.label}</p>
                    <p><strong>Priority:</strong> ${issue.priority}</p>
                    <p><strong>Created:</strong> ${issue.createdAt}</p>
                </div>
            `;
            issue_modal.showModal();
        }

        // Helpers
        function toggleLoader(show) {
            document.getElementById('loader').classList.toggle('hidden', !show);
            document.getElementById('issues-grid').classList.toggle('hidden', show);
        }

        function updateCounts() {
            document.getElementById('open-count').innerText = allIssues.filter(i => i.status === 'open').length;
            document.getElementById('closed-count').innerText = allIssues.filter(i => i.status === 'closed').length;
        }
   