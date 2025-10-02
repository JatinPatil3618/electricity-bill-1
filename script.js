 // Array to store customer data
        let customers = [];
        let customerCounter = 0;

        // Pricing structure based on the provided image
        const pricingStructure = {
            house: [
                { min: 0, max: 10, rate: 5 },
                { min: 11, max: 100, rate: 10 },
                { min: 101, max: 200, rate: 30 },
                { min: 201, max: Infinity, rate: 80 }
            ],
            commercial: [
                { min: 0, max: 10, rate: 10 },
                { min: 11, max: 100, rate: 20 },
                { min: 101, max: 200, rate: 60 },
                { min: 201, max: Infinity, rate: 100 }
            ]
        };

        // Function to calculate electricity bill based on units and connection type
        function calculateBill(units, connectionType) {
            const pricing = pricingStructure[connectionType.toLowerCase()];
            let totalBill = 0;
            let breakdown = [];

            // Find which tier the total units fall into
            let applicableTier = null;
            for (let tier of pricing) {
                if (units >= tier.min && units <= tier.max) {
                    applicableTier = tier;
                    break;
                }
                // Handle >200 case
                if (tier.min === 201 && units > 200) {
                    applicableTier = tier;
                    break;
                }
            }

            if (applicableTier) {
                totalBill = units * applicableTier.rate;
                breakdown.push({
                    range: applicableTier.min === 201 ? `>200` : `${applicableTier.min}-${applicableTier.max}`,
                    units: units,
                    rate: applicableTier.rate,
                    cost: totalBill
                });
            }

            return { totalBill, breakdown };
        }

        // Function to add a new customer form
        function addCustomer() {
            customerCounter++;
            const customersContainer = document.getElementById('customersContainer');
            
            const customerDiv = document.createElement('div');
            customerDiv.className = 'customer-form';
            customerDiv.id = `customer-${customerCounter}`;
            
            customerDiv.innerHTML = `
                <h3>👤 Customer ${customerCounter}</h3>
                <table class="form-table">
                    <thead>
                        <tr>
                            <th>Customer ID</th>
                            <th>Customer Name</th>
                            <th>Units Consumed</th>
                            <th>Connection Type</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><input type="text" id="customerId-${customerCounter}" placeholder="Enter Customer ID" required></td>
                            <td><input type="text" id="customerName-${customerCounter}" placeholder="Enter Customer Name" required></td>
                            <td><input type="number" id="units-${customerCounter}" placeholder="Enter Units" min="0" required></td>
                            <td>
                                <select id="connectionType-${customerCounter}" required>
                                    <option value="">Select Type</option>
                                    <option value="house">House</option>
                                    <option value="commercial">Commercial</option>
                                </select>
                            </td>
                            <td>
                                <button class="calculate-btn" onclick="calculateCustomerBill(${customerCounter})">Calculate</button>
                                ${customerCounter > 1 ? `<button class="remove-btn" onclick="removeCustomer(${customerCounter})">Remove</button>` : ''}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div id="result-${customerCounter}"></div>
            `;
            
            customersContainer.appendChild(customerDiv);
        }

        // Function to calculate bill for a specific customer
        function calculateCustomerBill(customerIndex) {
            const customerId = document.getElementById(`customerId-${customerIndex}`).value;
            const customerName = document.getElementById(`customerName-${customerIndex}`).value;
            const units = parseInt(document.getElementById(`units-${customerIndex}`).value);
            const connectionType = document.getElementById(`connectionType-${customerIndex}`).value;
            
            // Validation
            if (!customerId || !customerName || !units || !connectionType) {
                alert('Please fill all fields for Customer ' + customerIndex);
                return;
            }
            
            if (units < 0) {
                alert('Units cannot be negative');
                return;
            }
            
            // Calculate bill
            const billResult = calculateBill(units, connectionType);
            
            // Update customer data in array
            const existingCustomerIndex = customers.findIndex(c => c.index === customerIndex);
            const customerData = {
                index: customerIndex,
                id: customerId,
                name: customerName,
                units: units,
                connectionType: connectionType,
                totalBill: billResult.totalBill,
                breakdown: billResult.breakdown
            };
            
            if (existingCustomerIndex !== -1) {
                customers[existingCustomerIndex] = customerData;
            } else {
                customers.push(customerData);
            }
            
            // Display result
            displayResult(customerIndex, customerData, billResult);
            
            // Update summary
            updateSummary();
        }

        // Function to display calculation result
        function displayResult(customerIndex, customerData, billResult) {
            const resultDiv = document.getElementById(`result-${customerIndex}`);
            
            let breakdownHTML = '';
            billResult.breakdown.forEach(tier => {
                breakdownHTML += `<p>${tier.range} units: ${tier.units} × ₹${tier.rate} = ₹${tier.cost}</p>`;
            });
            
            resultDiv.innerHTML = `
                <div class="result">
                    <h4>💡 Bill Calculation for ${customerData.name}</h4>
                    <p><strong>Customer ID:</strong> ${customerData.id}</p>
                    <p><strong>Connection Type:</strong> ${customerData.connectionType.charAt(0).toUpperCase() + customerData.connectionType.slice(1)}</p>
                    <p><strong>Total Units:</strong> ${customerData.units}</p>
                    <div style="margin: 10px 0;">
                        <strong>Breakdown:</strong><br>
                        ${breakdownHTML}
                    </div>
                    <p class="total-amount">💰 Total Bill: ₹${billResult.totalBill}</p>
                </div>
            `;
        }

        // Function to remove a customer
        function removeCustomer(customerIndex) {
            const customerDiv = document.getElementById(`customer-${customerIndex}`);
            customerDiv.remove();
            
            // Remove from customers array
            customers = customers.filter(c => c.index !== customerIndex);
            
            // Update summary
            updateSummary();
        }

        // Function to update summary statistics
        function updateSummary() {
            const summaryDiv = document.getElementById('summary');
            
            if (customers.length === 0) {
                summaryDiv.style.display = 'none';
                return;
            }
            
            summaryDiv.style.display = 'block';
            
            const totalCustomers = customers.length;
            const totalUnits = customers.reduce((sum, customer) => sum + customer.units, 0);
            const totalBill = customers.reduce((sum, customer) => sum + customer.totalBill, 0);
            const averageBill = totalCustomers > 0 ? Math.round(totalBill / totalCustomers) : 0;
            
            document.getElementById('totalCustomers').textContent = totalCustomers;
            document.getElementById('totalUnits').textContent = totalUnits;
            document.getElementById('totalBill').textContent = `₹${totalBill}`;
            document.getElementById('averageBill').textContent = `₹${averageBill}`;
        }

        // Initialize with one customer form
        window.onload = function() {
            addCustomer();
        };