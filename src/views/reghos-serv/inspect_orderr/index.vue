<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="病人姓名" prop="patientName">
        <el-input
          v-model="queryParams.patientName"
          placeholder="请输入病人姓名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['reghos-serv:inspect_orderr:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['reghos-serv:inspect_orderr:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['reghos-serv:inspect_orderr:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['reghos-serv:inspect_orderr:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="inspect_orderrList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="检查项目订单id" align="center" prop="inspectOrderId" v-if="true"/>
      <el-table-column label="病人姓名" align="center" prop="patientName" />
      <el-table-column label="医师姓名" align="center" prop="userName" />
      <el-table-column label="住院id" align="center" prop="enterId" />
      <el-table-column label="检查项目名" align="center" prop="inspectName" />
      <el-table-column label="检查项目时间" align="center" prop="inspectOrderDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.inspectOrderDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="检查项目价格" align="center" prop="inspectOrderPrice" />
      
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['reghos-serv:inspect_orderr:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['reghos-serv:inspect_orderr:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改检查项目订单对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="病人id" prop="patientId">
          <el-input v-model="form.patientId" placeholder="请输入病人id" />
        </el-form-item>
        <el-form-item label="开单医师id" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入开单医师id" />
        </el-form-item>
        <el-form-item label="挂号id" prop="registerId">
          <el-input v-model="form.registerId" placeholder="请输入挂号id" />
        </el-form-item>
        <el-form-item label="住院id" prop="enterId">
          <el-input v-model="form.enterId" placeholder="请输入住院id" />
        </el-form-item>
        <el-form-item label="检查项目id" prop="inspectId">
          <el-input v-model="form.inspectId" placeholder="请输入检查项目id" />
        </el-form-item>
        <el-form-item label="检查项目时间" prop="inspectOrderDate">
          <el-date-picker clearable
            v-model="form.inspectOrderDate"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="请选择检查项目时间">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="检查项目价格" prop="inspectOrderPrice">
          <el-input v-model="form.inspectOrderPrice" placeholder="请输入检查项目价格" />
        </el-form-item>
        <el-form-item label="病人姓名" prop="patientName">
          <el-input v-model="form.patientName" placeholder="请输入病人姓名" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listInspect_orderr, getInspect_orderr, delInspect_orderr, addInspect_orderr, updateInspect_orderr } from "@/api/reghos-serv/inspect_orderr";

export default {
  name: "Inspect_orderr",
  data() {
    return {
      // 按钮loading
      buttonLoading: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 检查项目订单表格数据
      inspect_orderrList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        patientName: undefined,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询检查项目订单列表 */
    getList() {
      this.loading = true;
      listInspect_orderr(this.queryParams).then(response => {
        this.inspect_orderrList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        inspectOrderId: undefined,
        patientId: undefined,
        userId: undefined,
        registerId: undefined,
        enterId: undefined,
        inspectId: undefined,
        inspectOrderDate: undefined,
        inspectOrderPrice: undefined,
        patientName: undefined,
        createBy: undefined,
        createTime: undefined,
        updateBy: undefined,
        updateTime: undefined,
        remark: undefined
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.inspectOrderId)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加检查项目订单";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true;
      this.reset();
      const inspectOrderId = row.inspectOrderId || this.ids
      getInspect_orderr(inspectOrderId).then(response => {
        this.loading = false;
        this.form = response.data;
        this.open = true;
        this.title = "修改检查项目订单";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.buttonLoading = true;
          if (this.form.inspectOrderId != null) {
            updateInspect_orderr(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          } else {
            addInspect_orderr(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const inspectOrderIds = row.inspectOrderId || this.ids;
      this.$modal.confirm('是否确认删除检查项目订单编号为"' + inspectOrderIds + '"的数据项？').then(() => {
        this.loading = true;
        return delInspect_orderr(inspectOrderIds);
      }).then(() => {
        this.loading = false;
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).finally(() => {
        this.loading = false;
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('reghos-serv/inspect_orderr/export', {
        ...this.queryParams
      }, `inspect_orderr_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
