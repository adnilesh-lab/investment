import requests
import sys
import json
from datetime import datetime

class FamilyInvestmentAPITester:
    def __init__(self, base_url="https://wealth-manager-38.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_members = []
        self.created_investments = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {method} {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_dashboard_stats_empty(self):
        """Test dashboard stats when no data exists"""
        return self.run_test("Dashboard Stats (Empty)", "GET", "dashboard/stats", 200)

    def test_get_family_members_empty(self):
        """Test getting family members when none exist"""
        return self.run_test("Get Family Members (Empty)", "GET", "family-members", 200)

    def test_get_investments_empty(self):
        """Test getting investments when none exist"""
        return self.run_test("Get Investments (Empty)", "GET", "investments", 200)

    def test_create_family_member(self, name, relationship):
        """Test creating a family member"""
        data = {
            "name": name,
            "relationship": relationship
        }
        success, response = self.run_test(
            f"Create Family Member ({name})",
            "POST",
            "family-members",
            200,
            data=data
        )
        if success and 'id' in response:
            self.created_members.append(response['id'])
            return response['id']
        return None

    def test_get_family_members(self):
        """Test getting all family members"""
        return self.run_test("Get All Family Members", "GET", "family-members", 200)

    def test_get_family_member_by_id(self, member_id):
        """Test getting a specific family member"""
        return self.run_test(
            f"Get Family Member by ID",
            "GET",
            f"family-members/{member_id}",
            200
        )

    def test_create_investment(self, member_id, investment_name, issued_by, investment_type, amount):
        """Test creating an investment"""
        data = {
            "member_id": member_id,
            "investment_name": investment_name,
            "issued_by": issued_by,
            "investment_type": investment_type,
            "purchase_amount": amount,
            "interest_rate": 12.5,
            "interest_date": "2025-12-31",
            "contact_number": "+91 9876543210",
            "website": "https://example.com",
            "additional_fields": {
                "folio_number": "ABC123456"
            }
        }
        success, response = self.run_test(
            f"Create Investment ({investment_name})",
            "POST",
            "investments",
            200,
            data=data
        )
        if success and 'id' in response:
            self.created_investments.append(response['id'])
            return response['id']
        return None

    def test_get_investments(self):
        """Test getting all investments"""
        return self.run_test("Get All Investments", "GET", "investments", 200)

    def test_get_investments_by_member(self, member_id):
        """Test filtering investments by member"""
        return self.run_test(
            "Get Investments by Member",
            "GET",
            "investments",
            200,
            params={"member_id": member_id}
        )

    def test_get_investments_by_type(self, investment_type):
        """Test filtering investments by type"""
        return self.run_test(
            "Get Investments by Type",
            "GET",
            "investments",
            200,
            params={"investment_type": investment_type}
        )

    def test_get_investment_by_id(self, investment_id):
        """Test getting a specific investment"""
        return self.run_test(
            f"Get Investment by ID",
            "GET",
            f"investments/{investment_id}",
            200
        )

    def test_dashboard_stats_with_data(self):
        """Test dashboard stats with data"""
        return self.run_test("Dashboard Stats (With Data)", "GET", "dashboard/stats", 200)

    def test_delete_investment(self, investment_id):
        """Test deleting an investment"""
        success, _ = self.run_test(
            f"Delete Investment",
            "DELETE",
            f"investments/{investment_id}",
            200
        )
        if success and investment_id in self.created_investments:
            self.created_investments.remove(investment_id)
        return success

    def test_delete_family_member(self, member_id):
        """Test deleting a family member (should also delete their investments)"""
        success, _ = self.run_test(
            f"Delete Family Member",
            "DELETE",
            f"family-members/{member_id}",
            200
        )
        if success and member_id in self.created_members:
            self.created_members.remove(member_id)
        return success

    def test_invalid_endpoints(self):
        """Test invalid endpoints and error handling"""
        print("\n🔍 Testing Error Handling...")
        
        # Test invalid member ID
        self.run_test("Invalid Member ID", "GET", "family-members/invalid-id", 400)
        
        # Test non-existent member
        self.run_test("Non-existent Member", "GET", "family-members/507f1f77bcf86cd799439011", 404)
        
        # Test invalid investment ID
        self.run_test("Invalid Investment ID", "GET", "investments/invalid-id", 400)
        
        # Test creating investment with invalid member
        invalid_data = {
            "member_id": "invalid-id",
            "investment_name": "Test Investment",
            "issued_by": "Test Issuer",
            "investment_type": "Mutual Funds",
            "purchase_amount": 10000
        }
        self.run_test("Create Investment with Invalid Member", "POST", "investments", 400, data=invalid_data)

    def cleanup(self):
        """Clean up created test data"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete created investments
        for investment_id in self.created_investments[:]:
            self.test_delete_investment(investment_id)
        
        # Delete created members
        for member_id in self.created_members[:]:
            self.test_delete_family_member(member_id)

def main():
    print("🚀 Starting Family Investment Tracker API Tests")
    print("=" * 60)
    
    tester = FamilyInvestmentAPITester()
    
    try:
        # Test basic endpoints
        tester.test_root_endpoint()
        tester.test_dashboard_stats_empty()
        tester.test_get_family_members_empty()
        tester.test_get_investments_empty()
        
        # Test family member operations
        member1_id = tester.test_create_family_member("John Doe", "Self")
        member2_id = tester.test_create_family_member("Jane Doe", "Spouse")
        
        if member1_id and member2_id:
            tester.test_get_family_members()
            tester.test_get_family_member_by_id(member1_id)
            
            # Test investment operations
            investment1_id = tester.test_create_investment(
                member1_id, "HDFC Top 100 Fund", "HDFC Mutual Fund", "Mutual Funds", 50000
            )
            investment2_id = tester.test_create_investment(
                member2_id, "SBI Fixed Deposit", "State Bank of India", "Fixed Deposits", 100000
            )
            
            if investment1_id and investment2_id:
                tester.test_get_investments()
                tester.test_get_investments_by_member(member1_id)
                tester.test_get_investments_by_type("Mutual Funds")
                tester.test_get_investment_by_id(investment1_id)
                tester.test_dashboard_stats_with_data()
        
        # Test error handling
        tester.test_invalid_endpoints()
        
        # Clean up
        tester.cleanup()
        
    except Exception as e:
        print(f"\n💥 Test suite failed with error: {str(e)}")
        return 1
    
    # Print results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"❌ {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())