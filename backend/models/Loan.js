import mongoose from "mongoose";

const schema =
new mongoose.Schema({

loanId:{
type:String,
index:true
},

farmerId:{
type:
mongoose.Schema.Types.ObjectId,
ref:"Farmer"
},

// First lender to fund it (all lenders are in the Investment collection)
lenderId:{
type:
mongoose.Schema.Types.ObjectId,
ref:"Lender"
},

purpose:{
type:String,
required:true
},

amount:{
type:Number,
required:true
},

// Principal plus simple interest for the full term
totalRepayable:Number,

// What is still owed, out of totalRepayable
remainingBalance:Number,

// Raised so far from lenders; the loan activates when this reaches amount
fundedAmount:{
type:Number,
default:0
},

lenderCount:{
type:Number,
default:0
},

// "monthly": equal installments every month
// "harvest": equal installments in the chosen harvest months only
repaymentPlan:{
type:String,
enum:["monthly","harvest"],
default:"monthly"
},

// 1-12; used when repaymentPlan is "harvest"
harvestMonths:[Number],

interestRate:Number,

durationMonths:Number,

dueDate:Date,

status:{
type:String,
index:true
},

repaymentStatus:String,

fundedBy:[
{
type:
mongoose.Schema.Types.ObjectId,
ref:"User"
}
],

approvedBy:{
type:
mongoose.Schema.Types.ObjectId,
ref:"User"
},

approvedAt:Date,

rejectionReason:String,

fundedAt:Date,

completedAt:Date

},
{
timestamps:true
});

export default
mongoose.model(
"Loan",
schema
);