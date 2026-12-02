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

remainingBalance:Number,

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